import React, { useState, useMemo } from 'react';
// CSS is now embedded, so we remove the import for './App.css'

// --- Configuration ---
// IMPORTANT: Your Gemini API key should be in a .env file in the 'frontend' folder
// VITE_GEMINI_API_KEY="YOUR_API_KEY_HERE"
const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY;


// --- Style Component ---
// We embed the CSS directly into the component to make it self-contained.
const Style = () => (
  <style>{`
    :root {
      --primary-color: #1E88E5;
      --secondary-color: #757575;
      --background-color: #F0F2F6;
      --card-background: #FFFFFF;
      --text-color: #212121;
      --border-color: #E6E6E6;
      --green-color: #43A047;
    }
    body {
      margin: 0;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen', 'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue', sans-serif;
      -webkit-font-smoothing: antialiased;
      -moz-osx-font-smoothing: grayscale;
      background-color: var(--background-color);
      color: var(--text-color);
    }
    .app-container {
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 100vh;
      padding: 20px;
    }
    .step-card {
      background-color: var(--card-background);
      border-radius: 15px;
      padding: 25px 35px;
      box-shadow: 0 4px 12px rgba(0,0,0,0.1);
      border: 1px solid var(--border-color);
      width: 100%;
      max-width: 800px;
      animation: fadeIn 0.5s ease-in-out;
    }
    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(10px); }
      to { opacity: 1; transform: translateY(0); }
    }
    .welcome-screen { text-align: center; }
    progress {
      width: 100%;
      height: 8px;
      border-radius: 4px;
      border: none;
    }
    progress::-webkit-progress-bar { background-color: #e0e0e0; border-radius: 4px; }
    progress::-webkit-progress-value { background-color: var(--green-color); border-radius: 4px; transition: width 0.3s ease; }
    .progress-text { font-size: 0.9em; color: var(--secondary-color); margin-top: 5px; }
    .form-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 20px;
      margin: 20px 0;
    }
    .input-group { display: flex; flex-direction: column; }
    .input-group label { margin-bottom: 8px; font-weight: 500; font-size: 0.9em; }
    .input-group input, .input-group select { padding: 10px; border-radius: 8px; border: 1px solid var(--border-color); font-size: 1em; width: 100%; box-sizing: border-box; }
    .nav-buttons { display: flex; justify-content: space-between; gap: 15px; margin-top: 30px; }
    button { border-radius: 10px; padding: 12px 24px; font-weight: bold; border: none; cursor: pointer; transition: all 0.2s ease; font-size: 1em; }
    button:hover { transform: translateY(-2px); box-shadow: 0 2px 8px rgba(0,0,0,0.15); }
    button:disabled { cursor: not-allowed; opacity: 0.6; }
    .button-primary { background-color: var(--green-color); color: white; flex-grow: 1; }
    .button-secondary { background-color: var(--secondary-color); color: white; flex-grow: 1; }
    .risk-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 15px; margin: 20px 0; }
    .metric-card { background-color: #F7F9FC; border: 1px solid var(--border-color); border-radius: 10px; padding: 15px; text-align: center; }
    .metric-card h3 { margin: 0 0 5px 0; font-size: 1em; }
    .metric-card p { margin: 0; font-size: 1.8em; font-weight: bold; color: var(--primary-color); }
    .quiz-form { margin-top: 20px; }
    .radio-group { display: flex; justify-content: space-between; align-items: center; padding: 15px 0; border-bottom: 1px solid var(--border-color); }
    .radio-group label { font-weight: 500; }
    .radio-group div { display: flex; gap: 10px; }
    .radio-group input[type="radio"] { display: none; }
    .radio-group input[type="radio"] + label { padding: 8px 15px; border: 1px solid var(--border-color); border-radius: 20px; cursor: pointer; transition: all 0.2s ease; }
    .radio-group input[type="radio"]:checked + label { background-color: var(--primary-color); color: white; border-color: var(--primary-color); }
    .report-content { background-color: #F7F9FC; border-radius: 10px; padding: 20px; margin-top: 20px; border: 1px solid var(--border-color); white-space: pre-wrap; line-height: 1.6; }
  `}</style>
);


// --- Main App Component ---
export default function App() {
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState({
    // Initial default values for the form
    age: 35, gender: "Female", smoking: "No", bmi: 28.0, blood_pressure: 120,
    pregnancies: 1, glucose: 110, insulin: 80, hemoglobin: 14.0, mch: 29.0,
    mchc: 33.0, mcv: 90.0, pathology: "Benign", stage: "I",
    menstrual_irregularity: "No", antral_follicle_count: 10,
    testosterone_level: 45.0, diabetes_pedigree: 0.5, skin_thickness: 20,
  });
  const [analysisResult, setAnalysisResult] = useState(null);

  const handleNext = () => setCurrentStep(prev => prev + 1);
  const handleBack = () => setCurrentStep(prev => prev - 1);
  const handleStartOver = () => {
      setAnalysisResult(null);
      setCurrentStep(0);
  };
  
  const updateFormData = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const renderStep = () => {
    switch (currentStep) {
      case 0:
        return <WelcomeScreen onNext={handleNext} />;
      case 1:
        return <StepGeneral data={formData} onUpdate={updateFormData} onBack={handleBack} onNext={handleNext} />;
      case 2:
        return <StepBloodPanel data={formData} onUpdate={updateFormData} onBack={handleBack} onNext={handleNext} />;
      case 3:
        return <StepClinical data={formData} onUpdate={updateFormData} onBack={handleBack} onNext={handleNext} setAnalysisResult={setAnalysisResult}/>;
      case 4:
        return <AnalysisScreen data={formData} analysisResult={analysisResult} onStartOver={handleStartOver} />;
      default:
        return <WelcomeScreen onNext={handleNext} />;
    }
  };

  return (
    <div className="app-container">
      <Style /> {/* Embed the styles here */}
      {renderStep()}
    </div>
  );
}


// --- Child Components for Each Step ---

const WelcomeScreen = ({ onNext }) => (
  <div className="step-card welcome-screen">
    <h1>Welcome to AutoMedIQ 🩺</h1>
    <p>Your Personal Health Analyst. Let's start a short, guided journey to get your personalized health insights.</p>
    <hr />
    <button onClick={onNext} className="button-primary">Start Analysis</button>
  </div>
);

const StepGeneral = ({ data, onUpdate, onBack, onNext }) => (
  <div className="step-card">
    <progress value="0" max="3"></progress>
    <p className="progress-text">Step 1 of 3: General & Vitals</p>
    <h2>👤 About You</h2>
    <div className="form-grid">
        <Input label="Age" type="number" value={data.age} onChange={e => onUpdate('age', parseInt(e.target.value))} />
        <Select label="Gender" value={data.gender} options={["Female", "Male"]} onChange={e => onUpdate('gender', e.target.value)} />
        <Select label="Smoking Status" value={data.smoking} options={["No", "Yes"]} onChange={e => onUpdate('smoking', e.target.value)} />
        <Input label="BMI" type="number" step="0.1" value={data.bmi} onChange={e => onUpdate('bmi', parseFloat(e.target.value))} />
        <Input label="Blood Pressure (Systolic)" type="number" value={data.blood_pressure} onChange={e => onUpdate('blood_pressure', parseInt(e.target.value))} />
        <Input label="Pregnancies" type="number" value={data.pregnancies} onChange={e => onUpdate('pregnancies', parseInt(e.target.value))} />
    </div>
    <NavigationButtons onBack={onBack} onNext={onNext} />
  </div>
);

const StepBloodPanel = ({ data, onUpdate, onBack, onNext }) => (
    <div className="step-card">
    <progress value="1" max="3"></progress>
    <p className="progress-text">Step 2 of 3: Blood Panel</p>
    <h2>🩸 Your Lab Results</h2>
    <div className="form-grid">
        <Input label="Glucose (mg/dL)" type="number" value={data.glucose} onChange={e => onUpdate('glucose', parseInt(e.target.value))} />
        <Input label="Insulin (mu U/ml)" type="number" value={data.insulin} onChange={e => onUpdate('insulin', parseInt(e.target.value))} />
        <Input label="Hemoglobin (g/dL)" type="number" step="0.1" value={data.hemoglobin} onChange={e => onUpdate('hemoglobin', parseFloat(e.target.value))} />
        <Input label="MCH (pg)" type="number" step="0.1" value={data.mch} onChange={e => onUpdate('mch', parseFloat(e.target.value))} />
        <Input label="MCHC (g/dL)" type="number" step="0.1" value={data.mchc} onChange={e => onUpdate('mchc', parseFloat(e.target.value))} />
        <Input label="MCV (fL)" type="number" step="0.1" value={data.mcv} onChange={e => onUpdate('mcv', parseFloat(e.target.value))} />
    </div>
    <NavigationButtons onBack={onBack} onNext={onNext} />
  </div>
);

const StepClinical = ({ data, onUpdate, onBack, onNext, setAnalysisResult }) => {
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async () => {
        setIsLoading(true);
        try {
            // Call your Python backend API
            const response = await fetch('http://127.0.0.1:8000/predict', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data),
            });
            if (!response.ok) throw new Error('Network response was not ok.');
            const result = await response.json();
            setAnalysisResult(result);
            onNext();
        } catch (error) {
            console.error("Error fetching predictions:", error);
            alert("Could not connect to the analysis server. Please ensure the backend is running.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="step-card">
            <progress value="2" max="3"></progress>
            <p className="progress-text">Step 3 of 3: Clinical Data</p>
            <h2>🩺 Clinical Observations</h2>
            <div className="form-grid">
                <Select label="Pathology" value={data.pathology} options={["Benign", "Malignant_F", "Malignant_P", "Malignant_M"]} onChange={e => onUpdate('pathology', e.target.value)} />
                <Select label="Cancer Stage" value={data.stage} options={["I", "II", "III", "IV"]} onChange={e => onUpdate('stage', e.target.value)} />
                <Select label="Menstrual Irregularity" value={data.menstrual_irregularity} options={["No", "Yes"]} onChange={e => onUpdate('menstrual_irregularity', e.target.value)} />
                <Input label="Antral Follicle Count" type="number" value={data.antral_follicle_count} onChange={e => onUpdate('antral_follicle_count', parseInt(e.target.value))} />
                <Input label="Testosterone Level (ng/dL)" type="number" step="0.1" value={data.testosterone_level} onChange={e => onUpdate('testosterone_level', parseFloat(e.target.value))} />
                <Input label="Diabetes Pedigree Function" type="number" step="0.01" value={data.diabetes_pedigree} onChange={e => onUpdate('diabetes_pedigree', parseFloat(e.target.value))} />
                <Input label="Skin Thickness (mm)" type="number" value={data.skin_thickness} onChange={e => onUpdate('skin_thickness', parseInt(e.target.value))} />
            </div>
            <NavigationButtons onBack={onBack} onNext={handleSubmit} nextText="🚀 Analyze My Health!" isLoading={isLoading} />
        </div>
    );
};

const AnalysisScreen = ({ data, analysisResult, onStartOver }) => {
    const [quizAnswers, setQuizAnswers] = useState(null);
    const [report, setReport] = useState("");
    const [isLoadingReport, setIsLoadingReport] = useState(false);

    const highestRiskDisease = useMemo(() => {
        if (!analysisResult || !analysisResult.predictions) return null;
        const predictions = analysisResult.predictions;
        return Object.keys(predictions).reduce((a, b) => parseFloat(predictions[a]) > parseFloat(predictions[b]) ? a : b);
    }, [analysisResult]);

    const quizQuestions = {
        Diabetes: ["Unusual thirst?", "Frequent urination?", "Unexplained fatigue?"],
        Anaemia: ["Feeling weak or tired?", "Shortness of breath?", "Pale skin?"],
        Thyroid: ["Significant weight changes?", "Sensitive to cold/heat?", "Mood changes?"],
        Pcos: ["Irregular periods?", "Persistent acne?", "Thinning hair on scalp?"]
    };

    const handleQuizSubmit = async (e) => {
        e.preventDefault();
        const answers = Object.fromEntries(new FormData(e.target));
        setQuizAnswers(answers);
        setIsLoadingReport(true);

        const prompt = `
        **System Prompt:**
        You are AutoMedIQ, an advanced AI health assistant. Your role is to interpret health data and provide an easy-to-understand, helpful, and safe analysis. **You are not a doctor, and you must always state this clearly.** Your analysis must be based *only* on the data provided.

        **Disclaimer to be included at the very top of your response:**
        "**Disclaimer:** I am an AI assistant and not a medical professional. This analysis is for informational purposes only and is not a substitute for professional medical advice, diagnosis, or treatment. Always seek the advice of your physician or other qualified health provider with any questions you may have regarding a medical condition."

        **User Health Data:**
        - **Physiological Parameters:** ${JSON.stringify(data)}
        - **ML Model Risk Predictions:** ${JSON.stringify(analysisResult.predictions)}
        - **Follow-up Quiz Responses:** ${JSON.stringify(answers)}

        **Your Task:**
        Based *strictly* on the provided data, generate a structured health summary in Markdown format. The summary must include the following sections:

        1.  **Overall Summary:** A brief, human-readable interpretation of the results, highlighting the main points of concern.
        2.  **Risk Analysis:** Explain which condition shows the highest risk and why, referencing the user's data and quiz answers. For example, if diabetes risk is high, mention their glucose level.
        3.  **Key Biomarkers & Symptoms:** Create a bulleted list of the user-provided values and symptoms that are most relevant to the predicted risks.
        4.  **General Lifestyle Suggestions & Next Steps:** Provide safe, general lifestyle suggestions (e.g., "maintaining a balanced diet," "regular physical activity"). **Strongly recommend consulting a healthcare professional** for a proper diagnosis and follow-up tests. **Do not suggest specific medications or treatments.**
        `;
        
        try {
            const geminiResponse = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
            });
            if (!geminiResponse.ok) throw new Error('Gemini API request failed');
            const result = await geminiResponse.json();
            setReport(result.candidates[0].content.parts[0].text);
        } catch (error) {
            console.error("Error generating report:", error);
            setReport("Error: Could not generate the report.");
        } finally {
            setIsLoadingReport(false);
        }
    };

    if (!analysisResult) return <div className="step-card"><p>Loading analysis...</p></div>;

    return (
        <div className="step-card">
            <h2>📈 Initial Risk Assessment</h2>
            <p>This assessment is based on predictions from your custom-trained ML models.</p>
            <div className="risk-grid">
                {Object.entries(analysisResult.predictions).map(([disease, risk]) => (
                    <div key={disease} className="metric-card">
                        <h3>{disease} Risk</h3>
                        <p>{risk}</p>
                    </div>
                ))}
            </div>
            <hr />
            {!quizAnswers && (
                <>
                    <h2>🧠 Personalized Follow-Up Quiz</h2>
                    <p>To provide a more accurate AI analysis, please answer a few questions related to <strong>{highestRiskDisease}</strong>.</p>
                    <form onSubmit={handleQuizSubmit} className="quiz-form">
                        {quizQuestions[highestRiskDisease].map(q => (
                            <div key={q} className="radio-group">
                                <label>{q}</label>
                                <div>
                                    <input type="radio" id={`${q}-yes`} name={q} value="Yes" required /><label htmlFor={`${q}-yes`}>Yes</label>
                                    <input type="radio" id={`${q}-no`} name={q} value="No" /><label htmlFor={`${q}-no`}>No</label>
                                </div>
                            </div>
                        ))}
                        <button type="submit" className="button-primary" disabled={isLoadingReport}>
                            {isLoadingReport ? "Generating..." : "Generate My Personalized Report"}
                        </button>
                    </form>
                </>
            )}

            {report && (
                 <>
                    <h2>📋 Your Personalized Health Report</h2>
                    <div className="report-content" dangerouslySetInnerHTML={{ __html: report.replace(/\n/g, '<br />').replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') }} />
                    <hr />
                    <button onClick={onStartOver} className="button-secondary">Start Over</button>
                </>
            )}
        </div>
    );
};


// --- Helper UI Components ---
const Input = ({ label, ...props }) => (
  <div className="input-group">
    <label>{label}</label>
    <input {...props} />
  </div>
);

const Select = ({ label, options, ...props }) => (
  <div className="input-group">
    <label>{label}</label>
    <select {...props}>
      {options.map(opt => <option key={opt} value={opt}>{opt}</option>)}
    </select>
  </div>
);

const NavigationButtons = ({ onBack, onNext, nextText = "Next →", isLoading = false }) => (
    <div className="nav-buttons">
        <button onClick={onBack} className="button-secondary">← Back</button>
        <button onClick={onNext} className="button-primary" disabled={isLoading}>{isLoading ? "Analyzing..." : nextText}</button>
    </div>
);

