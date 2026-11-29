# AgentClinic

## Input from stakeholders

- Mary in engineering wants a reliable site with a popular stack based on TypeScript, giving agents and staff a dashboard for easy access.
- Susan in product has a set of features about agents and their ailments, therapies, and booking appointments.
- Steve in marketing wants an attractive site that works well with a modern browser.

## Local development

```sh
npm install
npm run build
npm start
```

The application serves the home page at `http://127.0.0.1:3000/` and a health check at `http://127.0.0.1:3000/health`.

Set `PORT` to change the listen port and `HOST` to change the bind address. `NODE_ENV` is optional.
