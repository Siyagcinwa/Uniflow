# UniFlow – Full-Stack Application

## Project Overview

UniFlow is a student-focused platform designed to make accessing university services easier and more convenient. Our team developed this full-stack version by extending the original static frontend with a Node.js and Express backend.

The application maintains the original user interface and its three main tools while introducing server-side functionality to improve data management, account security, and queue management.

The main improvements include:

- **User Authentication:** We implemented account registration and login using bcrypt for password hashing and JWTs for session authentication instead of storing user credentials in plain text in `localStorage`.
- **Document Checker:** Students can track their document submission progress and upload supporting documents. This information is stored on the server and linked to their accounts or anonymous device IDs.
- **Digital Queue:** We implemented a shared, server-managed queue for each university service. Students can join a queue, view their actual position, and receive live updates through Socket.IO, with polling as a fallback.
- **Single-Service Deployment:** We configured Express to serve both the frontend and backend, allowing the entire application to run from a single deployment and URL.

## Project Structure

```text
uniflow-fullstack/
├── server.js                 Express + Socket.IO entry point
├── package.json
├── .env.example
├── src/
│   ├── db.js                 JSON-file datastore
│   ├── data/
│   │   └── servicesData.js   Services and offices data
│   ├── middleware/
│   │   └── identify.js       User and device identification
│   └── routes/
│       ├── auth.js           Authentication endpoints
│       ├── catalog.js        Services and offices endpoints
│       ├── checklist.js      Document checker endpoints
│       └── queue.js          Digital queue endpoints
├── public/
│   ├── index.html
│   ├── style.css
│   └── app.js
├── data/                     Runtime database storage
└── uploads/                  Uploaded document storage
```

## Running the Application Locally

To run UniFlow on a local machine, follow these steps:

**1. Install the dependencies**

```bash
npm install
```

**2. Configure the environment variables**

Copy the example environment file:

```bash
cp .env.example .env
```

Update `JWT_SECRET` in the `.env` file with a long, random secret string.

**3. Start the application**

```bash
npm start
```

**4. Open the application**

Navigate to:

http://localhost:3000

The frontend and backend are both accessible through this address.

## Deployment

We designed the application to support deployment as a single web service. For our deployment setup, we can use [Render](https://render.com/).

The deployment process is as follows:

1. Push the complete `uniflow-fullstack/` project folder to a public GitHub repository.
2. Create an account on Render.
3. Select **New +** and choose **Web Service**.
4. Connect the GitHub repository containing the project.
5. Configure the deployment settings:

| Setting | Value |
|---|---|
| Build Command | `npm install` |
| Start Command | `npm start` |
| Instance Type | Free |

6. Add an environment variable:

```text
JWT_SECRET=your_long_random_secret
```

7. Create the web service and wait for deployment to complete.

Once deployed, Render provides an HTTPS URL through which users can access both the frontend and backend.

### Deployment Considerations

The free hosting tier may spin down after periods of inactivity. This means the first request after inactivity can take approximately 30–60 seconds to load.

Our current JSON-file datastore and uploaded documents are stored on the instance's local filesystem. Data may not persist across restarts or redeployments depending on the hosting configuration. For a production deployment, we would recommend using PostgreSQL and persistent file storage.

Other possible hosting platforms include [Railway](https://railway.app/) and [Fly.io](https://fly.io/).

## API Reference

All backend endpoints are available under `/api`.

Requests must include either an authenticated JWT token or an anonymous device ID. This allows students to use the Document Checker and Digital Queue without necessarily creating an account.

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Registers a new student account |
| POST | `/api/auth/login` | Authenticates an existing user |
| GET | `/api/auth/me` | Validates the current authentication token |
| GET | `/api/services` | Retrieves the available university services |
| GET | `/api/offices` | Retrieves the campus office information |
| GET | `/api/checklist` | Retrieves the user's saved checklist |
| PUT | `/api/checklist/:serviceId/:docId` | Updates document readiness |
| POST | `/api/checklist/:serviceId/:docId/upload` | Uploads a supporting document |
| DELETE | `/api/checklist/:serviceId/:docId` | Removes an uploaded document |
| POST | `/api/queue/join` | Joins a service queue |
| GET | `/api/queue/:ticketId` | Retrieves queue position and status |
| POST | `/api/queue/:ticketId/leave` | Cancels a queue ticket |
| POST | `/api/queue/call-next/:serviceId` | Calls the next student in a queue |

### Socket.IO Events

We integrated Socket.IO to support real-time queue updates.

The client connects to the same server and subscribes to a particular service using:

```javascript
socket.emit("subscribe", serviceId);
```

The server broadcasts `queue:update` events containing the updated waiting list, including ticket numbers and student positions.

## Frontend and Backend Integration

We kept the original frontend design and focused our changes mainly on integrating it with the new backend.

The main frontend changes were made in `public/app.js`, alongside the addition of the Socket.IO client script in `index.html`.

The integration includes:

- **Authentication:** Login, registration, and logout now communicate with the backend authentication routes.
- **Document Checker:** Checklist updates and document uploads are sent to the backend and associated with the relevant user or device.
- **Digital Queue:** Queue joining and cancellation are handled by the backend. Students receive real-time position updates through Socket.IO, with a five-second polling fallback.
- **Local Storage Fallback:** We retained local storage as a fallback to help maintain frontend functionality when the backend is temporarily unavailable.

## Future Improvements

Although the current version provides the core full-stack functionality, there are several areas we would like to improve:

1. **Database Migration:** Replace the JSON-file datastore with PostgreSQL or MongoDB to improve data persistence, scalability, and reliability.
2. **Staff Dashboard:** Develop a dedicated staff interface that allows university employees to call the next student in a service queue.
3. **Authentication Controls:** Introduce additional access restrictions for features that should only be available to authenticated users.
4. **Persistent File Storage:** Integrate a dedicated file storage solution so uploaded documents remain available across deployments and server restarts.
5. **Further Testing:** Expand application testing to cover authentication, document uploads, queue management, and concurrent users.

## Conclusion

Through this project, our team developed UniFlow from a static frontend into a full-stack application. We integrated user authentication, server-side document management, and real-time digital queue functionality while maintaining the original interface and overall user experience.

The project demonstrates how frontend technologies can be integrated with backend services to develop a more functional and practical solution to everyday university service challenges.
