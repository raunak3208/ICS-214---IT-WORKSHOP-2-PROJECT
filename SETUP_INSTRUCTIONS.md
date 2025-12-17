# PatternIQ - Setup & Run Instructions


Project Setup Instructions

Setting Up the FastAPI Backend
Step 1: Install Dependencies

Go to your backend folder:

cd backend


Install FastAPI and Uvicorn (server to run FastAPI apps):

pip install fastapi uvicorn


If your backend uses databases or other packages, install them as well, for example:

pip install sqlalchemy pymysql pydantic

Step 2: Run the Backend Server

Run your FastAPI app file:

uvicorn main:app --reload


You should see something like:

INFO:     Uvicorn running on http://127.0.0.1:8000


Now open your browser and visit:

http://127.0.0.1:8000



3. Setting Up the React Frontend
Step 1: Move to the Frontend Folder
cd frontend

Step 2: Install Dependencies

Run:

npm install


If you face dependency or peer errors, use:

npm install --legacy-peer-deps

and then install 
npm install react-is
If you face dependency or peer errors, use:
npm install react-is --legacy-peer-deps


Step 3: Start the Frontend Server

Once installation is complete, start your React app:

npm run dev


Your frontend should now be available at:

http://localhost:3000

4. Running Backend and Frontend Together

Terminal 1 (Backend)

cd backend
uvicorn main:app --reload


Terminal 2 (Frontend)

npm ru dev


Both should now run simultaneously.