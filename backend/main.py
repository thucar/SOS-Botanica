from fastapi import FastAPI
from .api import routes

app = FastAPI(title="SOS-Botanica API")

# Include all routes from the routes module
app.include_router(routes.app)
