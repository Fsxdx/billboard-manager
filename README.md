# Billboard Manager App

Simple web application for managing billboard advertising requests.

## Features

- **Billboard Management**
  - Add, edit, and delete billboards
  - Track billboard locations with addresses
  - Unique non-editable IDs for each billboard

- **Request Management**
  - Create and manage advertising placement requests
  - Assign requests to specific billboards
  - Move requests between billboards
  - Automatic validation of rental periods
  - Date overlap detection
  - Sorted requests by start date

## Installation

### Prerequisites
- Node.js
- npm

### Local Development

1. Clone the repository:
```bash
git clone https://github.com/Fsxdx/billboard-manager.git
cd billboard-manager
```

2. Install dependencies:
```bash
npm install
```

3. Start the server:
```bash
npm start
```

For development with auto-reload:
```bash
npm run dev
```

4. Open your browser and navigate to:
```
http://localhost:3000
```

## Docker Deployment

1. Build and start the container:
```bash
docker-compose up -d --build
```

2. Open your browser and navigate to:
```
http://localhost:3000
```
