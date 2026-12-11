FROM python:3.11-slim

ARG INSTALL_APEX=false

WORKDIR /app

RUN apt-get update && apt-get install -y --no-install-recommends \
    gcc libpq-dev curl && rm -rf /var/lib/apt/lists/*

COPY requirements.txt requirements-apex.txt ./
RUN pip install --no-cache-dir -r requirements.txt \
    && if [ "$INSTALL_APEX" = "true" ]; then pip install --no-cache-dir -r requirements-apex.txt; fi

COPY . .

EXPOSE 8000

# Single worker avoids duplicating the ~2GB APEX checkpoint across processes;
# keep-alive 120s accommodates multimodal inference latency.
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000", "--workers", "1", "--timeout-keep-alive", "120"]
