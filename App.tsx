
import React, { useState, useEffect } from 'react';
import type { BusinessData, StrategyReport } from './types';
import { generateStrategy } from './services/geminiService';
import { Report } from './components/Report';
import { BriefcaseIcon, LightBulbIcon, PuzzlePieceIcon } from './components/icons';

const initialFormData: BusinessData = {
  businessName: '',
  industry: '',
  businessType: 'B2C',
  employeeCount: '1-10',
  businessVision: '',
  workflows: '',
  challenges: '',
  targetAudience: '',
  techStack: '',
  logoUrl: '',
};

const demoData: BusinessData = {
  businessName: 'Artisan Coffee Roasters',
  industry: 'Food & Beverage / E-commerce',
  businessType: 'B2C',
  employeeCount: '11-50',
  businessVision: 'To become the leading online provider of ethically sourced, specialty single-origin coffee, creating a community of coffee lovers and supporting sustainable farming practices worldwide.',
  workflows: 'Our core workflow involves: 1. Sourcing green coffee beans from partner farms. 2. Roasting and packaging beans in-house. 3. Managing online orders through our Shopify store. 4. Fulfilling and shipping orders. 5. Handling customer inquiries via email and social media. 6. Running targeted marketing campaigns on Instagram and Facebook.',
  challenges: 'Our main challenges are: 1. Inefficient inventory management, leading to stockouts of popular beans. 2. High volume of repetitive customer service questions (e.g., "Where is my order?"). 3. Difficulty personalizing marketing campaigns at scale. 4. Manually analyzing sales data is time-consuming.',
  targetAudience: 'Our target audience consists of coffee connoisseurs aged 25-45 who value quality, sustainability, and convenience. They are tech-savvy, active on social media, and willing to pay a premium for high-quality, ethically sourced products.',
  techStack: 'Shopify (e-commerce), Klaviyo (email marketing), ShipStation (shipping), Google Analytics, Instagram/Facebook for social media, Freshdesk (customer support).',
  logoUrl: 'https://images.unsplash.com/photo-1559496417-e7f25cb247f3?q=80&w=2564&auto=format&fit=crop',
};

const loadingMessages = [
  "Analyzing your business vision and challenges...",
  "Identifying high-impact AI opportunities...",
  "Selecting the best tools for your tech stack...",
  "Designing a phased implementation roadmap...",
  "Assessing potential risks and mitigation strategies...",
  "Putting the final touches on your professional report...",
];


const InputField: React.FC<{
    name: keyof BusinessData;
    label: string;
    value: string;
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => void;
    placeholder?: string;
    required?: boolean;
    component?: 'input' | 'textarea' | 'select';
    type?: string;
    rows?: number;
    children?: React.ReactNode;
}> = ({ name, label, value, onChange, placeholder, required = true, component = 'input', type = 'text', rows = 4, children }) => {
    const isSelect = component === 'select';
    const commonProps = {
        id: name,
        name,
        value,
        onChange,
        placeholder,
        required,
        className: `mt-2 block w-full px-4 py-2 bg-slate-50 text-slate-900 placeholder:text-slate-400 border border-slate-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition duration-150 ease-in-out ${isSelect ? 'pr-10 appearance-none bg-no-repeat bg-right' : ''}`,
        style: isSelect ? {
            backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`,
            backgroundPosition: 'right 0.5rem center',
            backgroundSize: '1.5em 1.5em',
        } : {},
    };

    return (
        <div>
            <label htmlFor={name} className="block text-sm font-semibold text-slate-700">{label}</label>
            {component === 'textarea' ? (
                <textarea {...commonProps} rows={rows} />
            ) : component === 'select' ? (
                <select {...commonProps}>{children}</select>
            ) : (
                <input type={type} {...commonProps} />
            )}
        </div>
    );
};


function App() {
  const [formData, setFormData] = useState<BusinessData>(initialFormData);
  const [report, setReport] = useState<StrategyReport | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [loadingMessage, setLoadingMessage] = useState(loadingMessages[0]);
  const [error, setError] = useState<string | null>(null);

  // Store the name/logo at submission time to pass to the report,
  // so the form can be cleared without affecting the report display.
  const [submittedBusinessName, setSubmittedBusinessName] = useState('');
  const [submittedLogoUrl, setSubmittedLogoUrl] = useState<string | undefined>('');

  useEffect(() => {
    let intervalId: number | undefined;
    if (isLoading) {
      let currentIndex = 0;
      setLoadingMessage(loadingMessages[currentIndex]);
      intervalId = window.setInterval(() => {
        currentIndex = (currentIndex + 1) % loadingMessages.length;
        setLoadingMessage(loadingMessages[currentIndex]);
      }, 2500); // cycle every 2.5 seconds
    }
    return () => {
      if (intervalId) {
        clearInterval(intervalId);
      }
    };
  }, [isLoading]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleLoadDemo = () => {
    setFormData(demoData);
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    setSubmittedBusinessName(formData.businessName);
    setSubmittedLogoUrl(formData.logoUrl);
    try {
      const result = await generateStrategy(formData);
      setReport(result);
    } catch (err) {
      setError("Sorry, we couldn't generate your AI strategy. The model may be overloaded. Please try again later.");
      console.error("Error generating strategy:", err);
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleBack = () => {
    setReport(null);
    setError(null);
    setFormData(initialFormData); // Reset form for a new report
  };

  if (report) {
    return <Report report={report} businessName={submittedBusinessName} logoUrl={submittedLogoUrl} onBack={handleBack} />;
  }

  return (
    <div className="bg-slate-50 min-h-screen font-sans antialiased">
      <style>{`
          @keyframes fadeIn {
            from { opacity: 0; transform: translateY(10px); }
            to { opacity: 1; transform: translateY(0); }
          }
          .animate-fade-in {
            animation: fadeIn 0.5s ease-in-out;
          }
      `}</style>
      <main className="max-w-4xl mx-auto p-4 sm:p-6 lg:p-8">
        <header className="text-center mb-10">
          <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-800 tracking-tight">AI Strategy Generator</h1>
          <p className="mt-4 text-lg text-slate-600 max-w-2xl mx-auto">Fill out the form below, and our AI will craft a tailored implementation roadmap to help you leverage artificial intelligence in your business.</p>
        </header>

        <form onSubmit={handleSubmit} className="bg-white p-6 sm:p-10 rounded-2xl shadow-xl space-y-8">
          
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-slate-800 border-b pb-3 flex items-center gap-3"><BriefcaseIcon /> Business Basics</h2>
            <div className="grid sm:grid-cols-2 gap-6">
              <InputField name="businessName" label="Business Name" value={formData.businessName} onChange={handleChange} placeholder="e.g., Acme Innovations Inc." />
              <InputField name="industry" label="Industry" value={formData.industry} onChange={handleChange} placeholder="e.g., E-commerce, SaaS, Retail" />
              <InputField name="businessType" label="Business Type" value={formData.businessType} onChange={handleChange} component="select">
                <option>B2C</option>
                <option>B2B</option>
                <option>Non-profit</option>
                <option>Other</option>
              </InputField>
              <InputField name="employeeCount" label="Number of Employees" value={formData.employeeCount} onChange={handleChange} component="select">
                <option>1-10</option>
                <option>11-50</option>
                <option>51-200</option>
                <option>201-1000</option>
                <option>1000+</option>
              </InputField>
            </div>
          </div>
          
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-slate-800 border-b pb-3 flex items-center gap-3"><LightBulbIcon /> Vision & Operations</h2>
            <InputField name="businessVision" label="Vision & Mission" value={formData.businessVision} onChange={handleChange} component="textarea" placeholder="Describe your company's long-term vision and core mission." />
            <InputField name="workflows" label="Current Workflows" value={formData.workflows} onChange={handleChange} component="textarea" placeholder="Briefly describe key day-to-day operations or workflows (e.g., customer support process, sales pipeline, content creation)." />
            <InputField name="challenges" label="Key Problems / Challenges" value={formData.challenges} onChange={handleChange} component="textarea" placeholder="What are the biggest challenges or pain points your business is currently facing?" />
          </div>

          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-slate-800 border-b pb-3 flex items-center gap-3"><PuzzlePieceIcon /> Market & Technology</h2>
            <InputField name="targetAudience" label="Target Audience" value={formData.targetAudience} onChange={handleChange} component="textarea" placeholder="Describe your ideal customer or target market segment." />
            <InputField name="techStack" label="Existing Technology Stack" value={formData.techStack} onChange={handleChange} component="textarea" placeholder="List the main software and tools you currently use (e.g., CRM, marketing automation, project management tools)." />
            <InputField name="logoUrl" label="Logo URL (Optional)" value={formData.logoUrl} onChange={handleChange} placeholder="https://example.com/logo.png" required={false} component="input" type="url" />
          </div>

          {error && (
            <div className="bg-red-100 border-l-4 border-red-500 text-red-70-0 p-4 rounded-md" role="alert">
              <p className="font-bold text-red-800">Oops, something went wrong!</p>
              <p className="text-red-700">{error}</p>
            </div>
          )}

          <div className="pt-5 flex flex-col-reverse sm:flex-row gap-4">
             <button type="button" onClick={handleLoadDemo} disabled={isLoading} className="w-full sm:w-auto flex justify-center py-3 px-6 border border-slate-300 rounded-lg shadow-sm text-base font-medium text-slate-700 bg-white hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-400 disabled:bg-slate-200 disabled:cursor-not-allowed transition-colors duration-300">
              Load Demo Data
            </button>
            <button type="submit" disabled={isLoading} className="flex-1 w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-lg font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-slate-400 disabled:cursor-not-allowed transition-colors duration-300">
              {isLoading ? 'Generating Strategy...' : 'Generate My AI Strategy'}
            </button>
          </div>
        </form>

        {isLoading && (
          <div className="fixed inset-0 bg-slate-900 bg-opacity-60 flex flex-col items-center justify-center z-50 text-center p-4 backdrop-blur-sm">
            <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-blue-400"></div>
            <p className="text-white text-2xl font-bold mt-8">Crafting your custom AI strategy...</p>
            <p key={loadingMessage} className="text-blue-200 text-lg mt-2 max-w-md animate-fade-in">{loadingMessage}</p>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
