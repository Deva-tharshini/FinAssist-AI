
from fastapi import APIRouter, Depends, HTTPException, Response
from sqlalchemy.orm import Session

from backend.app.dependencies import get_db
from backend.app.models.client import Client
from backend.app.schemas.client import (
    ClientCreate,
    ClientResponse,
    ClientUpdate
)

router = APIRouter(
    prefix="/api/clients",
    tags=["Clients"]
)


@router.post("/", response_model=ClientResponse, status_code=201)
def create_client(
    client_data: ClientCreate,
    db: Session = Depends(get_db)
):
    if client_data.email:
        existing_client = db.query(Client).filter(
            Client.email == client_data.email
        ).first()

        if existing_client:
            raise HTTPException(
                status_code=409,
                detail="A client with this email already exists"
            )

    new_client = Client(**client_data.model_dump())

    db.add(new_client)
    db.commit()
    db.refresh(new_client)

    return new_client

@router.get("/", response_model=list[ClientResponse])
def get_all_clients(
    db: Session = Depends(get_db)
):
    clients = db.query(Client).all()
    return clients

@router.get("/{client_id}", response_model=ClientResponse)
def get_client_by_id(
    client_id: int,
    db: Session = Depends(get_db)
):
    client = db.query(Client).filter(
        Client.id == client_id
    ).first()

    if not client:
        raise HTTPException(
            status_code=404,
            detail="Client not found"
        )

    return client

@router.patch("/{client_id}", response_model=ClientResponse)
def update_client(
    client_id: int,
    client_data: ClientUpdate,
    db: Session = Depends(get_db)
):
    client = db.query(Client).filter(
        Client.id == client_id
    ).first()

    if not client:
        raise HTTPException(
            status_code=404,
            detail="Client not found"
        )

    update_data = client_data.model_dump(exclude_unset=True)

    if update_data.get("email"):
        existing_client = db.query(Client).filter(
            Client.email == update_data["email"],
            Client.id != client_id
        ).first()

        if existing_client:
            raise HTTPException(
                status_code=409,
                detail="Email already belongs to another client"
            )

    for key, value in update_data.items():
        setattr(client, key, value)

    db.commit()
    db.refresh(client)

    return client

@router.delete("/{client_id}", status_code=204)
def delete_client(
    client_id: int,
    db: Session = Depends(get_db)
):
    client = db.query(Client).filter(
        Client.id == client_id
    ).first()

    if not client:
        raise HTTPException(
            status_code=404,
            detail="Client not found"
        )

    db.delete(client)
    db.commit()

    return Response(status_code=204)
