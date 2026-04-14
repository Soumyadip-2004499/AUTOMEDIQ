import React, { useState, useMemo } from 'react';

const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

export default function App() {
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState({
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
    <div style={styles.appContainer}>
      <style>{`
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', sans-serif;
          background: linear-gradient(135deg, #0f172e 0%, #1a1f3a 50%, #0f172e 100%);
          min-height: 100vh;
          color: #1a1a1a;
        }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes slideIn { from { opacity: 0; transform: translateX(-20px); } to { opacity: 1; transform: translateX(0); } }
        @keyframes glow { 0%, 100% { box-shadow: 0 0 20px rgba(99, 179, 237, 0.3); } 50% { box-shadow: 0 0 30px rgba(99, 179, 237, 0.5); } }
        @keyframes pulse { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.05); } }
      `}</style>
      {renderStep()}
    </div>
  );
}

const WelcomeScreen = ({ onNext }) => (
  <div style={styles.welcomeContainer}>
    <div style={styles.welcomeContent}>
      <div style={styles.welcomeIcon}>🩺</div>
      <h1 style={styles.welcomeTitle}>AutoMedIQ</h1>
      <p style={styles.welcomeSubtitle}>Your Personal AI Health Analyst</p>
      <p style={styles.welcomeDesc}>Comprehensive health insights powered by advanced machine learning. Get personalized analysis in minutes.</p>
      <div style={styles.featureGrid}>
        <div style={styles.featureItem}>
          <span style={styles.featureEmoji}>⚡</span>
          <p>Instant Analysis</p>
        </div>
        <div style={styles.featureItem}>
          <span style={styles.featureEmoji}>🎯</span>
          <p>Personalized</p>
        </div>
        <div style={styles.featureItem}>
          <span style={styles.featureEmoji}>🔒</span>
          <p>Private & Secure</p>
        </div>
      </div>
      <button onClick={onNext} style={styles.ctaButton}>
        Start Your Analysis
        <span style={styles.buttonArrow}>→</span>
      </button>
      <p style={styles.disclaimer}>Not a substitute for professional medical advice</p>
    </div>
  </div>
);

const StepGeneral = ({ data, onUpdate, onBack, onNext }) => (
  <StepContainer step={1} title="About You" subtitle="Let's start with your basic information">
    <div style={styles.formGrid}>
      <Input label="Age" type="number" value={data.age} onChange={e => onUpdate('age', parseInt(e.target.value))} />
      <Select label="Gender" value={data.gender} options={["Female", "Male"]} onChange={e => onUpdate('gender', e.target.value)} />
      <Select label="Smoking Status" value={data.smoking} options={["No", "Yes"]} onChange={e => onUpdate('smoking', e.target.value)} />
      <Input label="BMI" type="number" step="0.1" value={data.bmi} onChange={e => onUpdate('bmi', parseFloat(e.target.value))} />
      <Input label="Blood Pressure (Systolic)" type="number" value={data.blood_pressure} onChange={e => onUpdate('blood_pressure', parseInt(e.target.value))} />
      <Input label="Pregnancies" type="number" value={data.pregnancies} onChange={e => onUpdate('pregnancies', parseInt(e.target.value))} />
    </div>
    <NavigationButtons onBack={onBack} onNext={onNext} />
  </StepContainer>
);

const StepBloodPanel = ({ data, onUpdate, onBack, onNext }) => (
  <StepContainer step={2} title="Blood Panel Analysis" subtitle="Your lab results help us understand your health">
    <div style={styles.formGrid}>
      <Input label="Glucose (mg/dL)" type="number" value={data.glucose} onChange={e => onUpdate('glucose', parseInt(e.target.value))} />
      <Input label="Insulin (mu U/ml)" type="number" value={data.insulin} onChange={e => onUpdate('insulin', parseInt(e.target.value))} />
      <Input label="Hemoglobin (g/dL)" type="number" step="0.1" value={data.hemoglobin} onChange={e => onUpdate('hemoglobin', parseFloat(e.target.value))} />
      <Input label="MCH (pg)" type="number" step="0.1" value={data.mch} onChange={e => onUpdate('mch', parseFloat(e.target.value))} />
      <Input label="MCHC (g/dL)" type="number" step="0.1" value={data.mchc} onChange={e => onUpdate('mchc', parseFloat(e.target.value))} />
      <Input label="MCV (fL)" type="number" step="0.1" value={data.mcv} onChange={e => onUpdate('mcv', parseFloat(e.target.value))} />
    </div>
    <NavigationButtons onBack={onBack} onNext={onNext} />
  </StepContainer>
);

const StepClinical = ({ data, onUpdate, onBack, onNext, setAnalysisResult }) => {
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async () => {
    setIsLoading(true);
    try {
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
    <StepContainer step={3} title="Clinical Observations" subtitle="Complete your health profile">
      <div style={styles.formGrid}>
        <Select label="Pathology" value={data.pathology} options={["Benign", "Malignant_F", "Malignant_P", "Malignant_M"]} onChange={e => onUpdate('pathology', e.target.value)} />
        <Select label="Cancer Stage" value={data.stage} options={["I", "II", "III", "IV"]} onChange={e => onUpdate('stage', e.target.value)} />
        <Select label="Menstrual Irregularity" value={data.menstrual_irregularity} options={["No", "Yes"]} onChange={e => onUpdate('menstrual_irregularity', e.target.value)} />
        <Input label="Antral Follicle Count" type="number" value={data.antral_follicle_count} onChange={e => onUpdate('antral_follicle_count', parseInt(e.target.value))} />
        <Input label="Testosterone Level (ng/dL)" type="number" step="0.1" value={data.testosterone_level} onChange={e => onUpdate('testosterone_level', parseFloat(e.target.value))} />
        <Input label="Diabetes Pedigree Function" type="number" step="0.01" value={data.diabetes_pedigree} onChange={e => onUpdate('diabetes_pedigree', parseFloat(e.target.value))} />
        <Input label="Skin Thickness (mm)" type="number" value={data.skin_thickness} onChange={e => onUpdate('skin_thickness', parseInt(e.target.value))} />
      </div>
      <NavigationButtons onBack={onBack} onNext={handleSubmit} nextText="🚀 Analyze Now" isLoading={isLoading} />
    </StepContainer>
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

  if (!analysisResult) return <div style={styles.loadingContainer}><div style={styles.spinner}></div></div>;

  return (
    <div style={styles.analysisContainer}>
      <div style={styles.analysisCard}>
        <div style={styles.analysisHeader}>
          <h2 style={styles.analysisTitle}>📈 Your Risk Assessment</h2>
          <p style={styles.analysisSubtitle}>Based on your health data and ML predictions</p>
        </div>
        
        <div style={styles.riskGrid}>
          {Object.entries(analysisResult.predictions).map(([disease, risk], i) => (
            <RiskCard key={disease} disease={disease} risk={risk} index={i} />
          ))}
        </div>

        {!quizAnswers && (
          <div style={styles.quizSection}>
            <h3 style={styles.quizTitle}>🧠 Personalized Follow-Up</h3>
            <p style={styles.quizDesc}>Answer a few questions about <strong>{highestRiskDisease}</strong> for a more accurate analysis.</p>
            <form onSubmit={handleQuizSubmit} style={styles.quizForm}>
              {quizQuestions[highestRiskDisease].map(q => (
                <div key={q} style={styles.quizItem}>
                  <label style={styles.quizLabel}>{q}</label>
                  <div style={styles.quizOptions}>
                    <label style={styles.radioLabel}>
                      <input type="radio" name={q} value="Yes" required style={styles.radioInput} />
                      <span style={styles.radioText}>Yes</span>
                    </label>
                    <label style={styles.radioLabel}>
                      <input type="radio" name={q} value="No" style={styles.radioInput} />
                      <span style={styles.radioText}>No</span>
                    </label>
                  </div>
                </div>
              ))}
              <button type="submit" style={{...styles.submitButton, opacity: isLoadingReport ? 0.7 : 1}} disabled={isLoadingReport}>
                {isLoadingReport ? "Generating Report..." : "Generate My Report"}
              </button>
            </form>
          </div>
        )}

        {report && (
          <div style={styles.reportSection}>
            <h3 style={styles.reportTitle}>📋 Your Personalized Report</h3>
            <div style={styles.reportContent}>
              {report.split('\n').map((line, i) => (
                <div key={i} style={{marginBottom: '10px', lineHeight: '1.6'}}>
                  {line.includes('**') ? (
                    <strong>{line.replace(/\*\*/g, '')}</strong>
                  ) : (
                    line
                  )}
                </div>
              ))}
            </div>
            <button onClick={onStartOver} style={styles.restartButton}>
              Start New Analysis
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

const RiskCard = ({ disease, risk, index }) => (
  <div style={{...styles.riskCard, animation: `fadeIn 0.5s ease-out ${index * 0.1}s both`}}>
    <div style={styles.riskCardHeader}>
      <span style={styles.riskLabel}>{disease}</span>
      <span style={styles.riskBadge}>{risk}%</span>
    </div>
    <div style={styles.riskBar}>
      <div style={{...styles.riskFill, width: `${risk}%`, animation: `pulse 2s ease-in-out infinite`}}></div>
    </div>
  </div>
);

const StepContainer = ({ step, title, subtitle, children }) => (
  <div style={styles.stepContainer}>
    <div style={styles.progressBar}>
      <div style={{...styles.progressFill, width: `${(step / 3) * 100}%`}}></div>
    </div>
    <div style={styles.stepCard}>
      <div style={styles.stepHeader}>
        <div>
          <h2 style={styles.stepTitle}>{title}</h2>
          <p style={styles.stepSubtitle}>{subtitle}</p>
        </div>
        <div style={styles.stepBadge}>Step {step}/3</div>
      </div>
      {children}
    </div>
  </div>
);

const Input = ({ label, ...props }) => (
  <div style={styles.inputGroup}>
    <label style={styles.label}>{label}</label>
    <input {...props} style={styles.input} />
  </div>
);

const Select = ({ label, options, ...props }) => (
  <div style={styles.inputGroup}>
    <label style={styles.label}>{label}</label>
    <select {...props} style={styles.select}>
      {options.map(opt => <option key={opt} value={opt}>{opt}</option>)}
    </select>
  </div>
);

const NavigationButtons = ({ onBack, onNext, nextText = "Next", isLoading = false }) => (
  <div style={styles.navButtons}>
    <button onClick={onBack} style={styles.backButton}>← Back</button>
    <button onClick={onNext} style={{...styles.nextButton, opacity: isLoading ? 0.7 : 1}} disabled={isLoading}>
      {isLoading ? "Processing..." : nextText}
    </button>
  </div>
);

const styles = {
  appContainer: {
    width: '100vw',
    minHeight: '100vh',
    padding: '0',
    margin: '0',
    background: 'linear-gradient(135deg, #0f172e 0%, #1a1f3a 50%, #0f172e 100%)',
  },
  welcomeContainer: {
    width: '100vw',
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '40px 20px',
    animation: 'fadeIn 0.6s ease-out',
  },
  welcomeContent: {
    background: 'rgba(255, 255, 255, 0.95)',
    backdropFilter: 'blur(10px)',
    borderRadius: '20px',
    padding: '60px 40px',
    textAlign: 'center',
    boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)',
    border: '1px solid rgba(255, 255, 255, 0.2)',
    maxWidth: '600px',
    width: '100%',
  },
  welcomeIcon: {
    fontSize: '80px',
    marginBottom: '20px',
    display: 'inline-block',
    animation: 'pulse 2s ease-in-out infinite',
  },
  welcomeTitle: {
    fontSize: '48px',
    fontWeight: '700',
    background: 'linear-gradient(135deg, #63b3ed 0%, #4299e1 100%)',
    backgroundClip: 'text',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    marginBottom: '10px',
  },
  welcomeSubtitle: {
    fontSize: '20px',
    color: '#4a5568',
    marginBottom: '15px',
    fontWeight: '600',
  },
  welcomeDesc: {
    fontSize: '16px',
    color: '#718096',
    marginBottom: '30px',
    lineHeight: '1.6',
  },
  featureGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '20px',
    margin: '40px 0',
  },
  featureItem: {
    padding: '20px',
    background: '#f7fafc',
    borderRadius: '12px',
    textAlign: 'center',
    color: '#4a5568',
  },
  featureEmoji: {
    fontSize: '32px',
    display: 'block',
    marginBottom: '8px',
  },
  ctaButton: {
    background: 'linear-gradient(135deg, #63b3ed 0%, #4299e1 100%)',
    color: 'white',
    border: 'none',
    padding: '16px 40px',
    fontSize: '18px',
    fontWeight: '600',
    borderRadius: '12px',
    cursor: 'pointer',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '10px',
    transition: 'all 0.3s ease',
    boxShadow: '0 10px 30px rgba(99, 179, 237, 0.3)',
    marginBottom: '20px',
  },
  buttonArrow: {
    fontSize: '20px',
  },
  disclaimer: {
    fontSize: '12px',
    color: '#a0aec0',
  },
  stepContainer: {
    width: '100%',
    minHeight: '100vh',
    display: 'flex',
    flexDirection: 'column',
    padding: '40px 20px',
    animation: 'fadeIn 0.5s ease-out',
  },
  progressBar: {
    height: '4px',
    background: 'rgba(255, 255, 255, 0.1)',
    borderRadius: '2px',
    marginBottom: '20px',
    overflow: 'hidden',
    width: '100%',
  },
  progressFill: {
    height: '100%',
    background: 'linear-gradient(90deg, #63b3ed, #4299e1)',
    transition: 'width 0.4s ease',
    borderRadius: '2px',
  },
  stepCard: {
    background: 'rgba(255, 255, 255, 0.95)',
    backdropFilter: 'blur(10px)',
    borderRadius: '20px',
    padding: '40px',
    boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)',
    border: '1px solid rgba(255, 255, 255, 0.2)',
    width: '100vw',
    maxWidth: '900px',
    margin: '0 auto',
    flex: 1,
  },
  stepHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '30px',
  },
  stepTitle: {
    fontSize: '32px',
    fontWeight: '700',
    color: '#1a202c',
    marginBottom: '8px',
  },
  stepSubtitle: {
    fontSize: '16px',
    color: '#718096',
  },
  stepBadge: {
    background: 'linear-gradient(135deg, #63b3ed, #4299e1)',
    color: 'white',
    padding: '8px 16px',
    borderRadius: '20px',
    fontSize: '14px',
    fontWeight: '600',
  },
  formGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '20px',
    marginBottom: '30px',
  },
  inputGroup: {
    display: 'flex',
    flexDirection: 'column',
    animation: 'slideIn 0.4s ease-out',
  },
  label: {
    fontSize: '14px',
    fontWeight: '600',
    color: '#2d3748',
    marginBottom: '8px',
  },
  input: {
    padding: '12px 16px',
    border: '2px solid #e2e8f0',
    borderRadius: '10px',
    fontSize: '16px',
    transition: 'all 0.3s ease',
    fontFamily: 'inherit',
  },
  select: {
    padding: '12px 16px',
    border: '2px solid #e2e8f0',
    borderRadius: '10px',
    fontSize: '16px',
    transition: 'all 0.3s ease',
    background: 'white',
    cursor: 'pointer',
    fontFamily: 'inherit',
  },
  navButtons: {
    display: 'flex',
    gap: '15px',
    marginTop: '30px',
  },
  backButton: {
    flex: 1,
    padding: '14px 24px',
    background: '#e2e8f0',
    color: '#2d3748',
    border: 'none',
    borderRadius: '10px',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
  },
  nextButton: {
    flex: 1,
    padding: '14px 24px',
    background: 'linear-gradient(135deg, #63b3ed, #4299e1)',
    color: 'white',
    border: 'none',
    borderRadius: '10px',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    boxShadow: '0 5px 15px rgba(99, 179, 237, 0.3)',
  },
  analysisContainer: {
    width: '100%',
    maxWidth: '1000px',
    animation: 'fadeIn 0.5s ease-out',
  },
  analysisCard: {
    background: 'rgba(255, 255, 255, 0.95)',
    backdropFilter: 'blur(10px)',
    borderRadius: '20px',
    padding: '40px',
    boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)',
    border: '1px solid rgba(255, 255, 255, 0.2)',
  },
  analysisHeader: {
    marginBottom: '30px',
  },
  analysisTitle: {
    fontSize: '36px',
    fontWeight: '700',
    color: '#1a202c',
    marginBottom: '8px',
  },
  analysisSubtitle: {
    fontSize: '16px',
    color: '#718096',
  },
  riskGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '20px',
    marginBottom: '40px',
  },
  riskCard: {
    background: 'linear-gradient(135deg, #f7fafc 0%, #edf2f7 100%)',
    padding: '20px',
    borderRadius: '12px',
    border: '1px solid #e2e8f0',
  },
  riskCardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '12px',
  },
  riskLabel: {
    fontWeight: '600',
    color: '#2d3748',
    fontSize: '14px',
  },
  riskBadge: {
    background: 'linear-gradient(135deg, #63b3ed, #4299e1)',
    color: 'white',
    padding: '4px 12px',
    borderRadius: '20px',
    fontSize: '14px',
    fontWeight: '700',
  },
  riskBar: {
    height: '8px',
    background: '#e2e8f0',
    borderRadius: '4px',
    overflow: 'hidden',
  },
  riskFill: {
    height: '100%',
    background: 'linear-gradient(90deg, #63b3ed, #4299e1)',
    borderRadius: '4px',
  },
  quizSection: {
    background: '#f7fafc',
    padding: '30px',
    borderRadius: '12px',
    marginBottom: '30px',
    border: '1px solid #e2e8f0',
  },
  quizTitle: {
    fontSize: '20px',
    fontWeight: '700',
    color: '#1a202c',
    marginBottom: '10px',
  },
  quizDesc: {
    color: '#718096',
    marginBottom: '25px',
  },
  quizForm: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
  },
  quizItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '15px 0',
    borderBottom: '1px solid #e2e8f0',
  },
  quizLabel: {
    fontWeight: '600',
    color: '#2d3748',
    flex: 1,
  },
  quizOptions: {
    display: 'flex',
    gap: '15px',
  },
  radioLabel: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    cursor: 'pointer',
    color: '#4a5568',
    fontWeight: '500',
  },
  radioInput: {
    cursor: 'pointer',
    width: '18px',
    height: '18px',
  },
  radioText: {
    fontSize: '15px',
  },
  submitButton: {
    background: 'linear-gradient(135deg, #63b3ed, #4299e1)',
    color: 'white',
    border: 'none',
    padding: '14px 24px',
    borderRadius: '10px',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    boxShadow: '0 5px 15px rgba(99, 179, 237, 0.3)',
    marginTop: '10px',
    width: '100%',
  },
  reportSection: {
    background: '#f7fafc',
    padding: '30px',
    borderRadius: '12px',
    marginTop: '30px',
    border: '1px solid #e2e8f0',
  },
  reportTitle: {
    fontSize: '24px',
    fontWeight: '700',
    color: '#1a202c',
    marginBottom: '20px',
  },
  reportContent: {
    color: '#2d3748',
    lineHeight: '1.8',
    fontSize: '15px',
    marginBottom: '25px',
  },
  restartButton: {
    background: '#e2e8f0',
    color: '#2d3748',
    border: 'none',
    padding: '12px 24px',
    borderRadius: '10px',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
  },
  loadingContainer: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: '100vh',
  },
  spinner: {
    width: '50px',
    height: '50px',
    border: '4px solid rgba(99, 179, 237, 0.2)',
    borderTop: '4px solid #63b3ed',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
  },
};
