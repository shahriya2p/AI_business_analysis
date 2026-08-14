from pydantic import BaseModel, ConfigDict
from typing import Optional, List, Dict, Any
from datetime import datetime

# --- ClientInput Schemas ---
class ClientInputBase(BaseModel):
    input_type: str
    file_name: str
    file_path: str
    mime_type: str
    extracted_text: Optional[str] = None
    processing_status: Optional[str] = "pending"

class ClientInputCreate(ClientInputBase):
    project_id: int

class ClientInput(ClientInputBase):
    id: int
    project_id: int
    created_at: datetime
    
    model_config = ConfigDict(from_attributes=True)

# --- BusinessAnalysis Schemas ---
class BusinessAnalysisBase(BaseModel):
    raw_markdown: Optional[str] = None

class BusinessAnalysisCreate(BusinessAnalysisBase):
    project_id: int

class BusinessAnalysis(BusinessAnalysisBase):
    id: int
    project_id: int
    created_at: datetime
    updated_at: Optional[datetime] = None
    
    model_config = ConfigDict(from_attributes=True)

# --- SolutionDesign Schemas ---
class SolutionDesignBase(BaseModel):
    raw_markdown: Optional[str] = None

class SolutionDesignCreate(SolutionDesignBase):
    project_id: int

class SolutionDesign(SolutionDesignBase):
    id: int
    project_id: int
    created_at: datetime
    updated_at: Optional[datetime] = None
    
    model_config = ConfigDict(from_attributes=True)

# --- SolutionFeature Schemas ---
class SolutionFeatureBase(BaseModel):
    name: str
    description: Optional[str] = None
    priority: Optional[str] = None

class SolutionFeatureCreate(SolutionFeatureBase):
    project_id: int

class SolutionFeature(SolutionFeatureBase):
    id: int
    project_id: int
    created_at: datetime
    
    model_config = ConfigDict(from_attributes=True)

# --- POCOrder Schemas ---
# Defines the structure expected from the AI
class POCCustomer(BaseModel):
    name: Optional[str] = None
    phone: Optional[str] = None
    email: Optional[str] = None

class POCRequest(BaseModel):
    type: Optional[str] = None
    service: Optional[str] = None
    date: Optional[str] = None
    time: Optional[str] = None
    staff_preference: Optional[str] = None

class POCDetails(BaseModel):
    instructions: List[str] = []
    preferences: List[str] = []
    special_requirements: List[str] = []

class POCPayment(BaseModel):
    amount: Optional[str] = None
    advance: Optional[str] = None
    balance: Optional[str] = None

class ExtractedOrder(BaseModel):
    customer: POCCustomer
    request: POCRequest
    details: POCDetails
    payment: POCPayment
    status: Optional[str] = None
    source: Optional[str] = None
    confidence: Optional[str] = "high"

class POCOrderBase(BaseModel):
    data: Optional[Dict[str, Any]] = None
    source_input_id: Optional[int] = None

class POCOrderCreate(POCOrderBase):
    project_id: int

class POCOrderUpdate(BaseModel):
    data: Optional[Dict[str, Any]] = None

class POCOrder(POCOrderBase):
    id: int
    project_id: int
    created_at: datetime
    updated_at: Optional[datetime] = None
    
    model_config = ConfigDict(from_attributes=True)

# --- Project Schemas ---
class ProjectBase(BaseModel):
    name: str
    client_name: str
    description: Optional[str] = None
    status: Optional[str] = "pending"

class ProjectCreate(ProjectBase):
    pass

class ProjectUpdate(BaseModel):
    name: Optional[str] = None
    client_name: Optional[str] = None
    description: Optional[str] = None
    status: Optional[str] = None

class Project(ProjectBase):
    id: int
    created_at: datetime
    updated_at: Optional[datetime] = None
    
    inputs: List[ClientInput] = []
    analyses: List[BusinessAnalysis] = []
    solution_designs: List[SolutionDesign] = []
    features: List[SolutionFeature] = []
    poc_orders: List[POCOrder] = []
    
    model_config = ConfigDict(from_attributes=True)
