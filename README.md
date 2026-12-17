# SecureFile

Peer-to-peer file transfer and secure file management, built with React, Node.js, Express, MongoDB and WebRTC.

Live site: https://securefiles-nine.vercel.app/

## Run locally

```
npm install
npm install --prefix frontend
```

Create `backend/.env` using `backend/.env.example`, then run:

```
node backend/server.js
```

In a second terminal:

```
npm run dev --prefix frontend
```

See `DEPLOY.md` for Vercel deployment.