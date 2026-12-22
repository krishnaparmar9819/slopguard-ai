import type { SamplePreset } from "@/types/audit";

export const SAMPLE_PRESETS: SamplePreset[] = [
  {
    id: "react-fetch-slop",
    label: "React Data Fetching Slop",
    language: "react",
    description: "Switch between customer profiles while earlier requests are still in flight.",
    sloppyCode: `"use client";
import { useEffect, useState } from "react";

export default function Profile(props: any) {
  const [id, setId] = useState(props.customerId);
  const [customer, setCustomer] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => setId(props.customerId), [props.customerId]);

  useEffect(() => {
    setLoading(true);
    fetch("/api/customers/" + id)
      .then(res => res.json())
      .then((data: any) => setCustomer(data))
      .catch(() => {
        // TODO: handle error
      })
      .finally(() => setLoading(false));
  }, [id]);

  return loading ? <p>Loading...</p> : <h2>{customer?.name}</h2>;
}`,
    demoResult: {
      isDemoResult: true,
      slopScore: 79,
      craftGrade: "C",
      verdictTitle: "A slow response can show the wrong customer",
      summary: "Each request can overwrite the current profile and clear its loading indicator. A failed request can leave the previous customer on screen.",
      metrics: { readability: 62, security: 70, maintainability: 37, idiomaticCraft: 29 },
      issues: [
        {
          id: "react-race",
          severity: "high",
          category: "Error Handling",
          lineHint: "Lines 11–20",
          title: "Older requests can win the race",
          explanation: "If Alice loads after Bob, her response replaces Bob's profile. Either request can also clear the shared loading flag.",
          fixSuggestion: "Abort the request in effect cleanup, guard state updates with the abort signal and reset the view when the ID changes.",
        },
        {
          id: "react-mirror",
          severity: "medium",
          category: "Over-Engineering",
          lineHint: "Lines 5 and 9",
          title: "The component stores the same ID twice",
          explanation: "Copying the prop after render adds a render cycle during which the local ID still refers to the previous customer.",
          fixSuggestion: "Read customerId directly from props and use it as the fetch effect dependency.",
        },
        {
          id: "react-response",
          severity: "high",
          category: "Error Handling",
          lineHint: "Lines 14–18",
          title: "Failures render as successful lookups",
          explanation: "Fetch resolves on HTTP 404. The component accepts the error body as a customer and silently discards network and parsing failures.",
          fixSuggestion: "Check response.ok before decoding and render an accessible error state for failed lookups.",
        },
        {
          id: "react-types",
          severity: "medium",
          category: "Error Handling",
          lineHint: "Lines 4, 6 and 15",
          title: "Unchecked JSON reaches JSX",
          explanation: "The any annotations hide missing IDs and allow a nested object in name to trigger a React rendering error.",
          fixSuggestion: "Type the props, narrow the JSON from unknown and store only a validated name in the success state.",
        },
      ],
      refactoredCode: `"use client";
import { useEffect, useState } from "react";

type Props = { customerId: string };
type ProfileState =
  | { status: "loading" }
  | { status: "error" }
  | { status: "ready"; name: string };

export default function Profile({ customerId }: Props) {
  return <CustomerDetails key={customerId} customerId={customerId} />;
}

function CustomerDetails({ customerId }: Props) {
  const [state, setState] = useState<ProfileState>({ status: "loading" });

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    async function load() {
      try {
        const response = await fetch(
          "/api/customers/" + encodeURIComponent(customerId),
          { signal }
        );
        if (!response.ok) throw new Error("Customer lookup failed");
        const data: unknown = await response.json();
        if (!data || typeof data !== "object" || !("name" in data) ||
            typeof data.name !== "string" || !data.name.trim()) {
          throw new Error("Invalid customer profile");
        }
        if (!signal.aborted) setState({ status: "ready", name: data.name });
      } catch {
        if (!signal.aborted) setState({ status: "error" });
      }
    }

    void load();
    return () => controller.abort();
  }, [customerId]);

  if (state.status === "loading") return <p role="status">Loading profile…</p>;
  if (state.status === "error") return <p role="alert">Could not load profile.</p>;
  return <h2>{state.name}</h2>;
}`,
    },
  },
  {
    id: "node-auth-slop",
    label: "Express/Node Auth API Slop",
    language: "typescript",
    description: "Review an Express login endpoint that issues signed access tokens.",
    sloppyCode: `import { Router } from "express";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import { autoSanitizeLogin } from "express";
import { users } from "./db";

const router = Router();
const secret = process.env.JWT_SECRET || "dev-secret";

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await users.findByEmail(email);
    if (!user) return res.sendStatus(401);
    try {
      if (!(await bcrypt.compare(password, user.passwordHash))) {
        return res.sendStatus(401);
      }
      try {
        const token = jwt.sign({ sub: user.id }, secret);
        return res.json({ token });
      } catch (error: any) {
        return res.status(500).json({ stack: error.stack });
      }
    } catch (error: any) {
      return res.status(500).json({ stack: error.stack });
    }
  } catch (error: any) {
    return res.status(500).json({ stack: error.stack });
  }
});

export default router;`,
    demoResult: {
      isDemoResult: true,
      slopScore: 88,
      craftGrade: "D",
      verdictTitle: "Missing configuration silently weakens login",
      summary: "The route signs tokens with a predictable key when configuration is missing. Invalid input reaches the database and internal exceptions reach clients.",
      metrics: { readability: 43, security: 12, maintainability: 31, idiomaticCraft: 34 },
      issues: [
        {
          id: "auth-secret",
          severity: "high",
          category: "Security",
          lineHint: "Lines 8 and 20",
          title: "The signing key defaults to a public string",
          explanation: "Every deployment missing JWT_SECRET shares the same predictable key. Issued tokens also lack an expiration time.",
          fixSuggestion: "Require a randomly generated signing key at startup and issue short-lived tokens with an explicit algorithm.",
        },
        {
          id: "auth-body",
          severity: "high",
          category: "Security",
          lineHint: "Lines 12–16",
          title: "Untrusted values reach the lookup and password check",
          explanation: "Missing fields, arrays and objects can cause database or bcrypt errors. A missing body fails during destructuring.",
          fixSuggestion: "Validate the body at the route boundary and return 400 for malformed credentials before querying users.",
        },
        {
          id: "auth-import",
          severity: "medium",
          category: "Hallucination",
          lineHint: "Line 4",
          title: "Express has no autoSanitizeLogin export",
          explanation: "The named import fails type checking and the unused binding provides no validation.",
          fixSuggestion: "Remove the import and explicitly parse credentials with a schema.",
        },
        {
          id: "auth-stack",
          severity: "high",
          category: "Security",
          lineHint: "Lines 23, 26 and 29",
          title: "Internal stack traces cross the API boundary",
          explanation: "Exceptions can expose server paths, dependency names and database details in the response body.",
          fixSuggestion: "Send a generic error response and record diagnostics through a private, redacting logger.",
        },
        {
          id: "auth-nesting",
          severity: "medium",
          category: "Over-Engineering",
          lineHint: "Lines 11–30",
          title: "Three handlers repeat the same recovery logic",
          explanation: "The nested catch blocks handle lookup, comparison and signing failures identically. A change to one branch can leave the others inconsistent.",
          fixSuggestion: "Use early returns for expected failures and one catch for unexpected exceptions.",
        },
      ],
      refactoredCode: `import { Router } from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { z } from "zod";

type User = { id: string; passwordHash: string };
type Dependencies = {
  findByEmail: (email: string) => Promise<User | null>;
  logError: (error: unknown) => void;
};

const credentials = z.object({
  email: z.string().trim().max(254).email(),
  password: z.string().min(1).refine(value => Buffer.byteLength(value) <= 72),
});

export async function createLoginRouter({ findByEmail, logError }: Dependencies) {
  const key = process.env.JWT_SECRET;
  if (!key || !/^[a-f0-9]{64}$/i.test(key)) {
    throw new Error("JWT_SECRET must encode 32 random bytes as hex");
  }
  const secret = Buffer.from(key, "hex");
  const dummyHash = await bcrypt.hash("invalid account", 12);
  const router = Router();

  router.post("/login", async (req, res) => {
    const input = credentials.safeParse(req.body);
    if (!input.success) {
      res.status(400).json({ error: "Invalid login format" });
      return;
    }

    try {
      const { email, password } = input.data;
      const user = await findByEmail(email);
      const valid = await bcrypt.compare(password, user?.passwordHash ?? dummyHash);
      if (!user || !valid) {
        res.status(401).json({ error: "Invalid credentials" });
        return;
      }

      const token = jwt.sign({}, secret, {
        subject: user.id,
        algorithm: "HS256",
        expiresIn: "15m",
      });
      res.set("Cache-Control", "no-store").json({ token });
    } catch (error) {
      logError(error);
      res.status(500).json({ error: "Login unavailable" });
    }
  });

  return router;
}`,
    },
  },
  {
    id: "python-script-slop",
    label: "Python Data Pipeline Slop",
    language: "python",
    description: "Match daily orders to customers and export invoice rows in input order.",
    sloppyCode: `import os
import sys
import json
from datetime import datetime

def invoice_rows(orders, customers, rows=[]):
    # Loop through items
    for order in orders:
        try:
            # Loop through customers
            for customer in customers:
                if customer["id"] == order["customer_id"]:
                    # Append the result
                    rows.append({
                        "order_id": order["id"],
                        "email": customer["email"],
                        "cents": int(order["cents"]),
                    })
        except:
            pass
    return rows`,
    demoResult: {
      isDemoResult: true,
      slopScore: 82,
      craftGrade: "D",
      verdictTitle: "Invoice batches can mix records and lose orders",
      summary: "Repeated calls reuse previous results. Invalid amounts and missing customers silently drop invoices, while repeated customer scans slow larger batches.",
      metrics: { readability: 60, security: 58, maintainability: 32, idiomaticCraft: 24 },
      issues: [
        {
          id: "python-default",
          severity: "high",
          category: "Error Handling",
          lineHint: "Line 6",
          title: "The output list survives across calls",
          explanation: "Python creates the default list once. A second batch appends to the first batch and mutates the earlier caller's result.",
          fixSuggestion: "Allocate a fresh result list inside invoice_rows on every invocation.",
        },
        {
          id: "python-silent",
          severity: "high",
          category: "Error Handling",
          lineHint: "Lines 9–20",
          title: "Invalid orders disappear without a diagnostic",
          explanation: "A missing field or malformed amount skips an order. The bare except also swallows interrupts, and unmatched customers produce no row.",
          fixSuggestion: "Raise a contextual validation error with the row number for invalid orders and unknown customer IDs. Preserve the original exception as the cause.",
        },
        {
          id: "python-join",
          severity: "medium",
          category: "Performance",
          lineHint: "Lines 8–12",
          title: "Every order scans every customer",
          explanation: "Doubling both inputs quadruples the comparisons. Duplicate customer IDs can also produce multiple invoices for one order.",
          fixSuggestion: "Index customers by ID once, reject duplicates and perform one dictionary lookup per order.",
        },
        {
          id: "python-noise",
          severity: "low",
          category: "Dead Code",
          lineHint: "Lines 1–4, 7, 10 and 13",
          title: "Unused imports and comments obscure the join",
          explanation: "None of the four imports contributes to invoice generation. The comments repeat syntax while leaving the expected input format unexplained.",
          fixSuggestion: "Remove unused imports and describe the input and failure behavior in a function docstring.",
        },
      ],
      refactoredCode: `from collections.abc import Iterable, Mapping
from typing import TypedDict


class Invoice(TypedDict):
    order_id: str
    email: str
    cents: int


def required_text(record: Mapping[str, object], key: str) -> str:
    value = record.get(key)
    if not isinstance(value, str) or not value.strip():
        raise ValueError(f"Expected nonempty text for {key}")
    return value.strip()


def invoice_rows(
    orders: Iterable[Mapping[str, object]],
    customers: Iterable[Mapping[str, object]],
) -> list[Invoice]:
    """Join by string ID in order, rejecting the whole batch on invalid data."""
    emails: dict[str, str] = {}
    for number, customer in enumerate(customers, start=1):
        try:
            customer_id = required_text(customer, "id")
            if customer_id in emails:
                raise ValueError("Duplicate customer ID")
            emails[customer_id] = required_text(customer, "email")
        except ValueError as exc:
            raise ValueError(f"Customer row {number}: {exc}") from exc

    rows: list[Invoice] = []
    for number, order in enumerate(orders, start=1):
        try:
            order_id = required_text(order, "id")
            email = emails.get(required_text(order, "customer_id"))
            if email is None:
                raise ValueError("Unknown customer ID")
            cents = order.get("cents")
            if isinstance(cents, str) and cents.isascii() and cents.isdecimal():
                cents = int(cents)
            if isinstance(cents, bool) or not isinstance(cents, int) or cents < 0:
                raise ValueError("Expected nonnegative integer cents")
            rows.append({"order_id": order_id, "email": email, "cents": cents})
        except ValueError as exc:
            raise ValueError(f"Order row {number}: {exc}") from exc
    return rows`,
    },
  },
];

