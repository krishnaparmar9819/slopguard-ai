FROM node:24-bookworm-slim
RUN apt-get update && apt-get install -y --no-install-recommends python3 && rm -rf /var/lib/apt/lists/*
WORKDIR /app
ENV NEXT_PUBLIC_STATIC_ONLY=1
ENV SLOPGUARD_SYNTAX_PYTHON=/usr/bin/python3
ENV NEXT_PUBLIC_PROJECT_FILES=12
ENV NEXT_PUBLIC_PROJECT_BYTES=60000
COPY package.json package-lock.json ./
RUN npm ci --include=dev
COPY . .
RUN npm run build
ENV NODE_ENV=production
USER node
HEALTHCHECK --interval=15s --timeout=4s --start-period=30s CMD node -e "fetch('http://127.0.0.1:'+(process.env.PORT||3000)+'/').then(r=>{if(r.status!==200)process.exitCode=1},()=>{process.exitCode=1})"
CMD ["sh", "-c", "\"$SLOPGUARD_SYNTAX_PYTHON\" -I -S -c 'import sys; assert sys.implementation.name == \"cpython\" and sys.version_info >= (3, 10); print(sys.version)' && exec npm start -- -H 0.0.0.0 -p \"${PORT:-3000}\""]
