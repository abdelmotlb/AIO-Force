# Standalone backend

The backend can run as a standalone Windows x64 service on a machine reachable by the frontend clients. It listens on `http://0.0.0.0:5050` by default, so configure the machine firewall to allow inbound TCP 5050 from the intended domain network and share the machine DNS name with frontend operators.

## Build the standalone package

On a machine with the .NET 10 SDK, run from this directory:

```powershell
.\publish-standalone.ps1
```

Copy `publish\win-x64` to the server machine. The package is self-contained and does not require the .NET runtime to be installed there. Run `SearchBackend.exe` from that directory. The process creates an empty SQLite database on first start in `data\sentences.db`; add real items through the API. Keep that directory writable and backed up. Subsequent starts use the same database.

## Configure the server

Settings can be supplied through environment variables. Double underscores map to nested configuration keys.

```powershell
$env:ASPNETCORE_URLS = 'http://0.0.0.0:5050'
$env:SearchBackend__CorsOrigins = 'https://frontend.example.corp;tauri://localhost'
$env:SearchBackend__DatabasePath = 'D:\SearchBackendData\sentences.db'
.\SearchBackend.exe
```

`ASPNETCORE_URLS` can use a specific interface address or port when needed. For browser frontends, list each exact frontend origin in `SearchBackend__CorsOrigins`, separated by semicolons. Native Tauri clients generally do not send a browser CORS preflight. Do not use a wildcard origin with credentials.

The API is available at `http://<server-name>:5050/api/items` and the readiness endpoint is `http://<server-name>:5050/health`. The frontend can be built against a server URL by setting `VITE_API_URL` to the full `/api/items` endpoint.

## Run from source

```powershell
dotnet run --project .\SearchBackend.csproj
```

By default this uses the same network listener and stores data under `backend\data`.
