import streamlit as st
import pandas as pd
import joblib
import os
from dotenv import load_dotenv
import google.generativeai as genai

# --- Configuration & API Key Loading ---
# Load environment variables from a .env file for security
load_dotenv()
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")

# Check for API Key and configure the Generative AI model
if not GEMINI_API_KEY:
    st.error("Error: GEMINI_API_KEY not found. Please create a .env file in your project folder and add your key.")
    st.stop()
genai.configure(api_key=GEMINI_API_KEY)


# --- Helper Function to Load Models & Scalers ---
def load_files(model_path, scaler_path):
    """Loads a model and its corresponding scaler if it exists."""
    model = joblib.load(model_path) if os.path.exists(model_path) else None
    scaler = joblib.load(scaler_path) if os.path.exists(scaler_path) else None
    return model, scaler


# --- Load All Models on Startup ---
models = {}
scalers = {}
model_names = ["anaemia", "diabetes", "thyroid", "pcos"]
all_models_loaded = True

for name in model_names:
    model_path = f"{name}_model.joblib"
    if not os.path.exists(model_path):
        all_models_loaded = False
        st.error(f"Error: Model file '{model_path}' not found. Please ensure all your exported models are in the same folder as this app.")
        break
    # Note: Scalers are optional. The app will handle cases where they are None.
    models[name], scalers[name] = load_files(model_path, f"{name}_scaler.joblib")

if not all_models_loaded:
    st.stop()


# --- Agentic AI Call for Analysis ---
def get_gemini_analysis(user_data, predictions, quiz_answers):
    """Generates a health analysis report using the Gemini API."""
    model = genai.GenerativeModel('gemini-2.5-flash')
    prompt = f"""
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
    try:
        response = model.generate_content(prompt)
        return response.text
    except Exception as e:
        st.error(f"An error occurred while generating the AI report: {e}")
        return "Error: Could not generate the report."


# --- UI Setup ---
st.set_page_config(page_title="AutoMedIQ", page_icon="❤️‍🩹", layout="wide")
st.title("AutoMedIQ: Your Personal Health Analyst 🩺")
st.markdown("Enter your health data below to receive an analysis based on four custom-trained machine learning models.")

# Initialize session state to store data across reruns
if 'analysis_done' not in st.session_state:
    st.session_state.analysis_done = False
if 'predictions' not in st.session_state:
    st.session_state.predictions = None
if 'user_data' not in st.session_state:
    st.session_state.user_data = None
if 'highest_risk_disease' not in st.session_state:
    st.session_state.highest_risk_disease = None
if 'quiz_answers' not in st.session_state:
    st.session_state.quiz_answers = None
if 'final_report' not in st.session_state:
    st.session_state.final_report = None


# --- Step 1: Comprehensive User Input Form ---
with st.form("health_form"):
    st.header("Step 1: Enter Your Health Data")

    st.subheader("👤 General & Vitals")
    c1, c2, c3, c4 = st.columns(4)
    with c1:
        age = c1.number_input("Age", 1, 120, 35)
        gender = c1.selectbox("Gender", ["Female", "Male"])
        smoking = c1.selectbox("Smoking Status", ["No", "Yes"])
    with c2:
        bmi = c2.number_input("BMI", 10.0, 60.0, 28.0, 0.1)
        blood_pressure = c2.number_input("Blood Pressure (Systolic)", 70, 200, 120)
    with c3:
        pregnancies = c3.number_input("Pregnancies", 0, 20, 1)
        glucose = c3.number_input("Glucose (mg/dL)", 50, 400, 110)
    with c4:
        insulin = c4.number_input("Insulin (mu U/ml)", 0, 900, 80)
        skin_thickness = c4.number_input("Skin Thickness (mm)", 0, 100, 20)
        
    st.subheader("🩸 Blood Panel")
    c1, c2, c3, c4 = st.columns(4)
    hemoglobin = c1.number_input("Hemoglobin (g/dL)", 5.0, 20.0, 14.0, 0.1)
    mch = c2.number_input("MCH (pg)", 20.0, 40.0, 29.0, 0.1)
    mchc = c3.number_input("MCHC (g/dL)", 25.0, 40.0, 33.0, 0.1)
    mcv = c4.number_input("MCV (fL)", 60.0, 120.0, 90.0, 0.1)

    st.subheader("🩺 Clinical Observations (Thyroid & PCOS)")
    c1, c2, c3 = st.columns(3)
    with c1:
        pathology = c1.selectbox("Pathology", ["Benign", "Malignant_F", "Malignant_P", "Malignant_M"], help="Pathology result from a biopsy, if available.")
        stage = c1.selectbox("Cancer Stage", ["I", "II", "III", "IV"], help="Cancer stage, if diagnosed.")
    with c2:
        menstrual_irregularity = c2.selectbox("Menstrual Irregularity", ["No", "Yes"])
        antral_follicle_count = c2.number_input("Antral Follicle Count", 0, 50, 10, help="Result from ultrasound, if available.")
    with c3:
        testosterone_level = c3.number_input("Testosterone Level (ng/dL)", 0.0, 150.0, 45.0, 0.1)
        diabetes_pedigree = c3.number_input("Diabetes Pedigree Function", 0.0, 2.5, 0.5, 0.01)

    submit_button = st.form_submit_button(label="Analyze My Health")


# --- Processing and Prediction Logic ---
if submit_button:
    st.session_state.analysis_done = True
    st.session_state.quiz_answers = None
    st.session_state.final_report = None

    user_input_dict = {
        'Gender': 1 if gender == "Female" else 0, 'Hemoglobin': hemoglobin, 'MCH': mch, 'MCHC': mchc, 'MCV': mcv,
        'Pregnancies': pregnancies, 'Glucose': glucose, 'BloodPressure': blood_pressure, 'SkinThickness': skin_thickness,
        'Insulin': insulin, 'BMI': bmi, 'DiabetesPedigreeFunction': diabetes_pedigree, 'Age': age,
        'Smoking': 1 if smoking == "Yes" else 0,
        'Pathology': ["Benign", "Malignant_F", "Malignant_P", "Malignant_M"].index(pathology),
        'Stage': ["I", "II", "III", "IV"].index(stage) + 1,
        'Menstrual_Irregularity': 1 if menstrual_irregularity == "Yes" else 0,
        'Testosterone_Level(ng/dL)': testosterone_level, 'Antral_Follicle_Count': antral_follicle_count,        # Placeholders for Thyroid features not in the UI, assuming 'No' or average values
        #'Physical_Examination': 0, 'Adenopathy': 0, 'Thyroid_History': 0, 'Cancer_History': 0, 
        #'Radiation_Therapy': 0, 'T3': 1, 'T4': 1, 'TSH': 1, 'T4U': 1, 'Goitre': 0, 'Hypothyroidism': 0
        # Correct placeholders with exact feature names from the Thyroid dataset
        'Hx Smoking': 0, 'Hx Radiothreapy': 0, 'Thyroid Function': 'Normal', 'Physical Examination': 'Normal',
        'Adenopathy': 'Normal', 'Focality': 'Uni-Focal', 'Risk': 'Low', 'T': 'T1a', 'N': 'N0', 'M': 'M0', 'Response': 'Excellent'
    }
    df = pd.DataFrame([user_input_dict])
    st.session_state.user_data = {k:v for k,v in user_input_dict.items() if not k.startswith('__')}


    feature_sets = {
        "anaemia": ['Gender', 'Hemoglobin', 'MCH', 'MCHC', 'MCV'],
        "diabetes": ['Pregnancies', 'Glucose', 'BloodPressure', 'SkinThickness', 'Insulin', 'BMI', 'DiabetesPedigreeFunction', 'Age'],
        #"thyroid": ['Age', 'Gender', 'Smoking', 'Physical_Examination', 'Adenopathy', 'Pathology', 
        #            'Cancer_History', 'Radiation_Therapy', 'Thyroid_History', 'Goitre', 
        #            'Hypothyroidism', 'T3', 'T4', 'TSH', 'T4U', 'Stage'],
        # Correct feature list for the Thyroid model with exact names and order
        "thyroid": ['Age', 'Gender', 'Smoking', 'Hx Smoking', 'Hx Radiothreapy', 'Thyroid Function',
                    'Physical Examination', 'Adenopathy', 'Pathology', 'Focality', 'Risk',
                    'T', 'N', 'M', 'Stage', 'Response'],
        "pcos": ['Age', 'BMI', 'Menstrual_Irregularity', 'Testosterone_Level(ng/dL)', 'Antral_Follicle_Count']
    }

    predictions = {}
    with st.spinner("Analyzing data with your custom models..."):
        for disease, model in models.items():
            features = feature_sets[disease]
            input_data = df[features]
            
            data_for_prediction = input_data
            if scalers[disease]:
                data_for_prediction = scalers[disease].transform(input_data)

            prediction_proba = model.predict_proba(data_for_prediction)
            risk_percentage = prediction_proba[0][1] * 100
            predictions[disease.capitalize()] = f"{risk_percentage:.2f}%"
    
    st.session_state.predictions = predictions
    if predictions:
        risk_values = {k: float(v.replace('%','')) for k, v in predictions.items()}
        st.session_state.highest_risk_disease = max(risk_values, key=risk_values.get)


# --- Display Results, Quiz, and Final Report ---
if st.session_state.analysis_done:
    st.header("Step 2: Initial Risk Assessment")
    st.markdown("This assessment is based on predictions from your custom-trained machine learning models.")
    if st.session_state.predictions:
        cols = st.columns(len(st.session_state.predictions))
        for i, (disease, risk) in enumerate(st.session_state.predictions.items()):
            cols[i].metric(label=f"**{disease} Risk**", value=risk)
    
    if st.session_state.highest_risk_disease and not st.session_state.quiz_answers:
        st.header(f"Step 3: Personalized Follow-Up Quiz for {st.session_state.highest_risk_disease}")
        st.markdown("Answering these questions provides more context for the AI agent's analysis.")
        quiz_questions = {
            "Diabetes": ["Unusual thirst?", "Frequent urination?", "Unexplained fatigue?", "Blurred vision?"],
            "Anaemia": ["Feeling weak or tired?", "Shortness of breath?", "Pale skin, lips, or nails?", "Frequent headaches?"],
            "Thyroid": ["Significant weight changes?", "Sensitive to cold/heat?", "Mood changes?", "Swelling in neck?"],
            "Pcos": ["Irregular periods?", "Persistent acne?", "Thinning hair on scalp?", "Struggle with weight management?"]
        }
        disease_key = st.session_state.highest_risk_disease
        if disease_key in quiz_questions:
            with st.form("quiz_form"):
                quiz_responses = {q: st.radio(q, ["Yes", "No"], key=q, horizontal=True) for q in quiz_questions[disease_key]}
                if st.form_submit_button("Generate My Personalized Report"):
                    st.session_state.quiz_answers = quiz_responses
                    st.rerun()

    if st.session_state.quiz_answers and not st.session_state.final_report:
        with st.spinner("🤖 AI agent is generating your comprehensive report..."):
            st.session_state.final_report = get_gemini_analysis(
                st.session_state.user_data, st.session_state.predictions, st.session_state.quiz_answers
            )
    
    if st.session_state.final_report:
        st.header("Step 4: Your Personalized Health Report")
        st.markdown(st.session_state.final_report)

