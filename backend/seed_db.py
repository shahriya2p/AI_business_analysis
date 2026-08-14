import asyncio
import json
from datetime import datetime
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession
from sqlalchemy.orm import sessionmaker
import os
from dotenv import load_dotenv
from app import models

load_dotenv()
DATABASE_URL = os.getenv("DATABASE_URL", "mysql+aiomysql://root:password@localhost:3310/ai_business_discovery")

async def seed_data():
    engine = create_async_engine(DATABASE_URL)
    async_session = sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)
    
    async with async_session() as session:
        # Create Dummy Project
        project = models.Project(
            name="Sample AI Retail Implementation",
            client_name="Acme Retail Corp",
            description="A test project demonstrating the discovery to POC flow."
        )
        session.add(project)
        await session.commit()
        await session.refresh(project)
        
        # Create Dummy Inputs
        input1 = models.ClientInput(
            project_id=project.id,
            input_type="transcript",
            file_name="kickoff_meeting.txt",
            file_path="/tmp/kickoff_meeting.txt",
            mime_type="text/plain",
            processing_status="completed",
            extracted_text="Client mentioned they process hundreds of orders manually. It takes too long and causes errors."
        )
        session.add(input1)
        
        # Create Dummy Business Analysis
        analysis = models.BusinessAnalysis(
            project_id=project.id,
            business_goal="Automate order processing and reduce manual errors.",
            current_process="Agents receive emails, manually extract order data, and enter it into a legacy system.",
            pain_points=["High manual error rate", "Slow processing time", "Lack of tracking"],
            business_requirements=["Must integrate with existing CRM", "Needs to process emails automatically"],
            functional_requirements=["Extract customer name, product, and quantity from unstructured text", "Provide approval workflow"],
            non_functional_requirements=["High availability", "Secure data handling"],
            user_roles=["Order Processing Agent", "Manager"],
            missing_information=["What is the legacy system API format?"],
            automation_opportunities=["Use NLP to parse incoming emails directly into order drafts"],
            recommended_improved_process="Emails bypass manual review initially, AI extracts data, agents only review flagged/low-confidence orders.",
            proposed_application="AI Order Inbox",
            main_features=["Email Ingestion", "AI Data Extraction", "Approval Dashboard"],
            main_modules=["Ingestion Module", "AI Processing Engine", "UI Dashboard"],
            proposed_workflow="1. Email received -> 2. AI Extracts Data -> 3. Draft created -> 4. Agent Approves -> 5. Sent to Legacy DB",
            assumptions=["Legacy DB has a REST API"],
            risks=["AI might misunderstand complex edge cases"]
        )
        session.add(analysis)
        
        # Create Dummy Solution Design
        solution = models.SolutionDesign(
            project_id=project.id,
            application_name="Acme OrderAI",
            application_description="An intelligent inbox that automatically parses incoming order emails into structured data for rapid approval.",
            user_roles=[
                {"role_name": "Agent", "responsibilities": ["Review AI extractions", "Approve drafts"]},
                {"role_name": "Admin", "responsibilities": ["Manage users", "View analytics"]}
            ],
            modules=[
                {"module_name": "Ingestion", "purpose": "Connects to email server"},
                {"module_name": "NLP Parser", "purpose": "Extracts entities via Gemini"},
                {"module_name": "Review UI", "purpose": "Frontend for agents"}
            ],
            features=[
                {"feature_name": "Auto-Extraction", "description": "Automatically parses emails.", "priority": "High"},
                {"feature_name": "Confidence Scoring", "description": "Flags unsure parses.", "priority": "Medium"}
            ],
            screens=[
                {
                    "screen_name": "Approval Dashboard",
                    "purpose": "List pending orders",
                    "important_information_displayed": ["Customer Name", "Order Value", "Status"],
                    "important_actions": ["Approve", "Reject", "Edit"]
                }
            ],
            workflow=[
                {"step_order": 1, "step_description": "Email Received", "actor_responsible": "System"},
                {"step_order": 2, "step_description": "Data Extracted", "actor_responsible": "System"},
                {"step_order": 3, "step_description": "Review & Approve", "actor_responsible": "Agent"}
            ]
        )
        session.add(solution)
        
        # Create Dummy POC Order
        order = models.POCOrder(
            project_id=project.id,
            customer_name="John Doe",
            items=[{"product": "Wireless Mouse", "quantity": 10}, {"product": "Keyboard", "quantity": 5}],
            status="Needs Review"
        )
        session.add(order)
        
        await session.commit()
        print(f"Successfully seeded database! New Project ID is {project.id}")

if __name__ == "__main__":
    asyncio.run(seed_data())
