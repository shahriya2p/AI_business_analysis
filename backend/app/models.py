from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey, JSON
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database import Base

class Project(Base):
    __tablename__ = "projects"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), index=True)
    client_name = Column(String(255), index=True)
    description = Column(Text, nullable=True)
    status = Column(String(50), default="pending")
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    inputs = relationship("ClientInput", back_populates="project", lazy="selectin", cascade="all, delete-orphan")
    analyses = relationship("BusinessAnalysis", back_populates="project", lazy="selectin", cascade="all, delete-orphan")
    solution_designs = relationship("SolutionDesign", back_populates="project", lazy="selectin", cascade="all, delete-orphan")
    features = relationship("SolutionFeature", back_populates="project", lazy="selectin", cascade="all, delete-orphan")
    poc_orders = relationship("POCOrder", back_populates="project", lazy="selectin", cascade="all, delete-orphan")

class ClientInput(Base):
    __tablename__ = "client_inputs"

    id = Column(Integer, primary_key=True, index=True)
    project_id = Column(Integer, ForeignKey("projects.id", ondelete="CASCADE"))
    input_type = Column(String(50)) # e.g., 'transcript', 'audio', 'pdf', 'image'
    file_name = Column(String(255))
    file_path = Column(String(500))
    mime_type = Column(String(100))
    extracted_text = Column(Text, nullable=True)
    processing_status = Column(String(50), default="pending")
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    project = relationship("Project", back_populates="inputs")

class BusinessAnalysis(Base):
    __tablename__ = "business_analyses"

    id = Column(Integer, primary_key=True, index=True)
    project_id = Column(Integer, ForeignKey("projects.id", ondelete="CASCADE"))
    
    raw_markdown = Column(Text, nullable=True)
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    project = relationship("Project", back_populates="analyses")

class SolutionDesign(Base):
    __tablename__ = "solution_designs"

    id = Column(Integer, primary_key=True, index=True)
    project_id = Column(Integer, ForeignKey("projects.id", ondelete="CASCADE"))
    
    raw_markdown = Column(Text, nullable=True)
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    project = relationship("Project", back_populates="solution_designs")

class SolutionFeature(Base):
    __tablename__ = "solution_features"

    id = Column(Integer, primary_key=True, index=True)
    project_id = Column(Integer, ForeignKey("projects.id", ondelete="CASCADE"))
    
    name = Column(String(255))
    description = Column(Text, nullable=True)
    priority = Column(String(50), nullable=True) # e.g., 'high', 'medium', 'low'
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    project = relationship("Project", back_populates="features")

class POCOrder(Base):
    __tablename__ = "poc_orders"

    id = Column(Integer, primary_key=True, index=True)
    project_id = Column(Integer, ForeignKey("projects.id", ondelete="CASCADE"))
    
    data = Column(JSON)
    
    source_input_id = Column(Integer, ForeignKey("client_inputs.id", ondelete="SET NULL"), nullable=True)
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    project = relationship("Project", back_populates="poc_orders")
    # source_input relation is optional but good for reference
