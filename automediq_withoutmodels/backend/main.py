from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import joblib
import pandas as pd
import os
from dotenv import load_dotenv

load_dotenv()

from langchain_google_genai import ChatGoogleGenerativeAI
from langchain.prompts import PromptTemplate
from langchain.chains import LLMChain

# --- Initialize FastAPI App & CORS ---
app = FastAPI()

origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

models = {}
scalers = {}
model_names = ["anaemia", "diabetes", "thyroid", "pcos"]

for name in model_names:
    model_path = f"../models/{name}_model.joblib"
    scaler_path = f"../models/{name}_scaler.joblib"
    if not os.path.exists(model_path):
        raise FileNotFoundError(f"Model file not found: {model_path}")
    models[name] = joblib.load(model_path)
    scalers[name] = joblib.load(scaler_path) if os.path.exists(scaler_path) else None

class HealthData(BaseModel):
    age: int
    gender: str
    smoking: str
    bmi: float
    blood_pressure: int
    pregnancies: int
    glucose: int
    insulin: int
    hemoglobin: float
    mch: float
    mchc: float
    mcv: float
    pathology: str
    stage: str
    menstrual_irregularity: str
    antral_follicle_count: int
    testosterone_level: float
    diabetes_pedigree: float
    skin_thickness: int

class ReportRequest(BaseModel):
    user_data: dict
    predictions: dict
    quiz_answers: dict



llm = ChatGoogleGenerativeAI(
    model="gemini-2.5-flash",
    google_api_key=os.getenv("GOOGLE_API_KEY"), # Use the key from the .env file
    temperature=0.7
)

# Create a prompt template that LangChain will populate
prompt_template = PromptTemplate(
    input_variables=["user_data", "predictions", "quiz_answers"],
    template="""
    **System Prompt:**
    You are AutoMedIQ, an advanced AI health assistant. Your role is to interpret health data and provide an easy-to-understand, helpful, and safe analysis. **You are not a doctor, and you must always state this clearly.** Your analysis must be based *only* on the data provided.

    **Disclaimer to be included at the very top of your response:**
    "**Disclaimer:** I am an AI assistant and not a medical professional. This analysis is for informational purposes only and is not a substitute for professional medical advice, diagnosis, or treatment. Always seek the advice of your physician or other qualified health provider with any questions you may have regarding a medical condition."

    **User Health Data:**
    - **Physiological Parameters:** {user_data}
    - **ML Model Risk Predictions:** {predictions}
    - **Follow-up Quiz Responses:** {quiz_answers}

    **Your Task:**
    Based *strictly* on the provided data, generate a structured health summary in Markdown format. The summary must include the following sections:

    1.  **Overall Summary:** A brief, human-readable interpretation of the results, highlighting the main points of concern.
    2.  **Risk Analysis:** Explain which condition shows the highest risk and why, referencing the user's data and quiz answers. For example, if diabetes risk is high, mention their glucose level.
    3.  **Key Biomarkers & Symptoms:** Create a bulleted list of the user-provided values and symptoms that are most relevant to the predicted risks.
    4.  **General Lifestyle Suggestions & Next Steps:** Provide safe, general lifestyle suggestions (e.g., "maintaining a balanced diet," "regular physical activity"). **Strongly recommend consulting a healthcare professional** for a proper diagnosis and follow-up tests. **Do not suggest specific medications or treatments.**
    """
)

# Create the LangChain chain by combining the LLM and the prompt
report_chain = LLMChain(llm=llm, prompt=prompt_template)


# --- API Endpoints ---
@app.post("/predict")
def predict(data: HealthData):
    """Receives health data, runs all models, and returns risk predictions."""
    user_input_dict = {
        'Gender': 1 if data.gender == "Female" else 0, 'Hemoglobin': data.hemoglobin, 'MCH': data.mch, 'MCHC': data.mchc, 'MCV': data.mcv,
        'Pregnancies': data.pregnancies, 'Glucose': data.glucose, 'BloodPressure': data.blood_pressure,
        'SkinThickness': data.skin_thickness, 'Insulin': data.insulin, 'BMI': data.bmi,
        'DiabetesPedigreeFunction': data.diabetes_pedigree, 'Age': data.age,
        'Smoking': 1 if data.smoking == "Yes" else 0,
        'Pathology': ["Benign", "Malignant_F", "Malignant_P", "Malignant_M"].index(data.pathology),
        'Stage': ["I", "II", "III", "IV"].index(data.stage) + 1,
        'Menstrual_Irregularity': 1 if data.menstrual_irregularity == "Yes" else 0,
        'Testosterone_Level(ng/dL)': data.testosterone_level,
        'Antral_Follicle_Count': data.antral_follicle_count,
        'Hx Smoking': 0, 'Hx Radiothreapy': 0, 'Thyroid Function': 'Normal', 'Physical Examination': 'Normal',
        'Adenopathy': 'Normal', 'Focality': 'Uni-Focal', 'Risk': 'Low', 'T': 'T1a', 'N': 'N0', 'M': 'M0', 'Response': 'Excellent'
    }
    df = pd.DataFrame([user_input_dict])
    feature_sets = {
        "anaemia": ['Gender', 'Hemoglobin', 'MCH', 'MCHC', 'MCV'],
        "diabetes": ['Pregnancies', 'Glucose', 'BloodPressure', 'SkinThickness', 'Insulin', 'BMI', 'DiabetesPedigreeFunction', 'Age'],
        "thyroid": ['Age', 'Gender', 'Smoking', 'Hx Smoking', 'Hx Radiothreapy', 'Thyroid Function','Physical Examination', 'Adenopathy', 'Pathology', 'Focality', 'Risk','T', 'N', 'M', 'Stage', 'Response'],
        "pcos": ['Age', 'BMI', 'Menstrual_Irregularity', 'Testosterone_Level(ng/dL)', 'Antral_Follicle_Count']
    }
    predictions = {}
    for disease, model in models.items():
        features = feature_sets[disease]
        input_data = df[features]
        data_for_prediction = input_data
        if scalers[disease]:
            data_for_prediction = scalers[disease].transform(input_data)
        prediction_proba = model.predict_proba(data_for_prediction)
        risk_percentage = prediction_proba[0][1] * 100
        predictions[disease.capitalize()] = f"{risk_percentage:.2f}%"
    return {"predictions": predictions}

@app.post("/generate_report")
def generate_report(request: ReportRequest):
    """Receives data and uses a LangChain chain to generate the AI report."""
    try:
        result = report_chain.run(
            user_data=request.user_data,
            predictions=request.predictions,
            quiz_answers=request.quiz_answers
        )
        return {"report": result}
    except Exception as e:
        return {"error": f"Failed to generate report using LangChain: {e}"}

