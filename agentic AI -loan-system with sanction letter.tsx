import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, CheckCircle, Download, Sparkles, Shield, Zap, FileText, CreditCard, UserCheck } from 'lucide-react';

const AgenticLoanSystem = () => {
  const [messages, setMessages] = useState([
    {
      type: 'system',
      agent: 'Master Agent',
      text: "Hello! I'm your AI Loan Assistant powered by Master-Worker Agentic AI. I'll help you get instant loan approval. Let's start!\n\nWhat's your name?",
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState('');
  const [currentAgent, setCurrentAgent] = useState('Master Agent');
  const [currentStep, setCurrentStep] = useState('name');
  const [userData, setUserData] = useState({
    name: '',
    loanAmount: 0,
    purpose: '',
    monthlyIncome: 0,
    creditScore: 0,
    employmentType: ''
  });
  const [isProcessing, setIsProcessing] = useState(false);
  const [agentActivity, setAgentActivity] = useState([]);
  const [sanctionLetter, setSanctionLetter] = useState(null);
  const [userEmail, setUserEmail] = useState('');
  const [emailSent, setEmailSent] = useState(false);
  const [creditScoreBreakdown, setCreditScoreBreakdown] = useState(null);
  const messagesEndRef = useRef(null);

  // Mock APIs
  const mockCRM = {
    verifyKYC: async (name) => {
      await new Promise(r => setTimeout(r, 1000));
      return { verified: true, customerId: 'CUST' + Math.floor(Math.random() * 100000) };
    }
  };

  const mockCreditBureau = { 
    getCreditScore: async (userData) => { 
      await new Promise(r => setTimeout(r, 1500)); 
      
      // Credit Score Calculation Logic
      let baseScore = 600;
      const breakdown = {
        employmentType: 0,
        incomeLevel: 0,
        loanToIncomeRatio: 0,
        purposeScore: 0,
        randomFactor: 0
      };
      
      // 1. Employment Type (Max: 80 points)
      if (userData.employmentType.toLowerCase().includes('salaried')) {
        breakdown.employmentType = 80;
      } else if (userData.employmentType.toLowerCase().includes('self')) {
        breakdown.employmentType = 60;
      } else if (userData.employmentType.toLowerCase().includes('business')) {
        breakdown.employmentType = 70;
      } else {
        breakdown.employmentType = 40;
      }
      
      // 2. Income Level (Max: 100 points)
      if (userData.monthlyIncome >= 100000) {
        breakdown.incomeLevel = 100;
      } else if (userData.monthlyIncome >= 50000) {
        breakdown.incomeLevel = 80;
      } else if (userData.monthlyIncome >= 30000) {
        breakdown.incomeLevel = 60;
      } else {
        breakdown.incomeLevel = 40;
      }
      
      // 3. Loan to Income Ratio (Max: 70 points)
      const loanToIncomeRatio = userData.loanAmount / userData.monthlyIncome;
      if (loanToIncomeRatio <= 5) {
        breakdown.loanToIncomeRatio = 70;
      } else if (loanToIncomeRatio <= 8) {
        breakdown.loanToIncomeRatio = 50;
      } else {
        breakdown.loanToIncomeRatio = 30;
      }
      
      // 4. Purpose Score (Max: 50 points)
      const purpose = userData.purpose.toLowerCase();
      if (purpose.includes('education') || purpose.includes('medical')) {
        breakdown.purposeScore = 50;
      } else if (purpose.includes('home') || purpose.includes('business')) {
        breakdown.purposeScore = 40;
      } else {
        breakdown.purposeScore = 30;
      }
      
      // 5. Random Factor (for variability, Max: 50 points)
      breakdown.randomFactor = Math.floor(Math.random() * 50);
      
      const finalScore = baseScore + breakdown.employmentType + breakdown.incomeLevel + 
                        breakdown.loanToIncomeRatio + breakdown.purposeScore + breakdown.randomFactor;
      
      return { score: Math.min(850, finalScore), breakdown };
    } 
  };
  const mockOfferMart = { getOffers: (income, creditScore) => ({ maxLoan: income * 10, interestRate: creditScore >= 750 ? 10.5 : creditScore >= 650 ? 12.5 : 15.5, tenure: 36 }) };

  // Worker Agents
  const agents = {
    sales: { 
      name: 'Sales Agent', 
      icon: CreditCard, 
      color: 'text-blue-600', 
      guideLoanSelection: (amount, income) => {
        const maxAffordable = income * 10;
        const minRequired = income * 0.25;
        const recommended = income * 5;
        
        let suitability = '';
        if (amount < minRequired) {
          suitability = 'too_low';
        } else if (amount <= recommended) {
          suitability = 'excellent';
        } else if (amount <= maxAffordable) {
          suitability = 'good';
        } else {
          suitability = 'too_high';
        }
        
        return { 
          suitable: amount >= minRequired && amount <= maxAffordable, 
          suitability,
          minRequired,
          maxAffordable,
          recommended,
          message: amount < minRequired 
            ? `⚠️ Amount too low!\n• Minimum: ₹${minRequired.toLocaleString()}\n• Your request: ₹${amount.toLocaleString()}`
            : amount <= recommended 
            ? `✅ Excellent choice!\n• Your request: ₹${amount.toLocaleString()}\n• Recommended range: ₹${minRequired.toLocaleString()} - ₹${recommended.toLocaleString()}\n• You're in the optimal zone!`
            : amount <= maxAffordable
            ? `✓ Good choice!\n• Your request: ₹${amount.toLocaleString()}\n• Maximum allowed: ₹${maxAffordable.toLocaleString()}\n• Consider lower amount for better terms`
            : `❌ Amount too high!\n• Maximum allowed: ₹${maxAffordable.toLocaleString()}\n• Your request: ₹${amount.toLocaleString()}\n• Please reduce amount`
        };
      }
    },
    verification: { 
      name: 'Verification Agent', 
      icon: UserCheck, 
      color: 'text-green-600', 
      verify: async (name, userData) => {
        const kyc = await mockCRM.verifyKYC(name);
        
        // Additional verification checks
        const checks = {
          nameVerified: true,
          ageVerified: true, // Simulated
          addressVerified: true, // Simulated
          panVerified: true, // Simulated
          aadhaarVerified: true // Simulated
        };
        
        const allPassed = Object.values(checks).every(v => v);
        
        return {
          ...kyc,
          checks,
          allPassed,
          verificationDetails: `
✅ Name Verification: Passed
✅ Age Verification: Passed (Above 21)
✅ Address Verification: Passed
✅ PAN Verification: Passed
✅ Aadhaar Verification: Passed

Customer ID: ${kyc.customerId}
Verification Status: ${allPassed ? 'APPROVED' : 'PENDING'}
          `
        };
      }
    },
    underwriting: {
      name: 'Underwriting Agent', icon: Shield, color: 'text-purple-600',
      evaluate: async (userData) => {
        try {
          // Step 1: Credit Score Calculation
          const creditResult = await mockCreditBureau.getCreditScore(userData);
          const creditScore = creditResult.score;
          
          // Step 2: Offer Calculation
          const offers = mockOfferMart.getOffers(userData.monthlyIncome, creditScore);
          
          // Step 3: EMI Calculation
          const emiLimit = userData.monthlyIncome * 0.5;
          const monthlyRate = offers.interestRate / 1200;
          const emi = (userData.loanAmount * monthlyRate * Math.pow(1 + monthlyRate, offers.tenure)) / (Math.pow(1 + monthlyRate, offers.tenure) - 1);
          
          // Step 4: Eligibility Checks
          const minLoanAmount = userData.monthlyIncome * 0.25;
          const checks = {
            minAmountCheck: userData.loanAmount >= minLoanAmount,
            creditScoreCheck: creditScore >= 650,
            maxAmountCheck: userData.loanAmount <= offers.maxLoan,
            emiCheck: emi <= emiLimit
          };
          
          let decision = 'approved', reason = 'All checks passed';
          
          if (!checks.minAmountCheck) {
            decision = 'rejected';
            reason = `Loan amount too low. Minimum: ₹${Math.round(minLoanAmount).toLocaleString()}`;
          } else if (!checks.creditScoreCheck) { 
            decision = 'rejected'; 
            reason = 'Credit score below minimum threshold (650)'; 
          } else if (!checks.maxAmountCheck) { 
            decision = 'rejected'; 
            reason = `Loan amount exceeds limit. Maximum: ₹${offers.maxLoan.toLocaleString()}`; 
          } else if (!checks.emiCheck) { 
            decision = 'conditional'; 
            reason = 'EMI exceeds 50% of salary. Salary slip required.'; 
          }
          
          return { 
            decision, reason, creditScore, 
            creditBreakdown: creditResult.breakdown,
            checks,
            emi: Math.round(emi), 
            emiLimit: Math.round(emiLimit),
            interestRate: offers.interestRate, 
            tenure: offers.tenure, 
            maxLoan: offers.maxLoan, 
            minLoan: Math.round(minLoanAmount),
            evaluationSteps: `
STEP 1: Credit Score Assessment
━━━━━━━━━━━━━━━━━━━━━━━━━━
Base Score: 600
+ Employment (${userData.employmentType}): ${creditResult.breakdown.employmentType} pts
+ Income Level (₹${userData.monthlyIncome.toLocaleString()}): ${creditResult.breakdown.incomeLevel} pts
+ Loan-to-Income Ratio: ${creditResult.breakdown.loanToIncomeRatio} pts
+ Purpose (${userData.purpose}): ${creditResult.breakdown.purposeScore} pts
+ Payment History: ${creditResult.breakdown.randomFactor} pts
FINAL SCORE: ${creditScore}

STEP 2: Eligibility Checks
━━━━━━━━━━━━━━━━━━━━━━━━━━
✓ Min Amount Check: ${checks.minAmountCheck ? 'PASSED' : 'FAILED'} (₹${userData.loanAmount.toLocaleString()} >= ₹${Math.round(minLoanAmount).toLocaleString()})
✓ Credit Score Check: ${checks.creditScoreCheck ? 'PASSED' : 'FAILED'} (${creditScore} >= 650)
✓ Max Amount Check: ${checks.maxAmountCheck ? 'PASSED' : 'FAILED'} (₹${userData.loanAmount.toLocaleString()} <= ₹${offers.maxLoan.toLocaleString()})
✓ EMI Check: ${checks.emiCheck ? 'PASSED' : 'FAILED'} (₹${Math.round(emi).toLocaleString()} <= ₹${Math.round(emiLimit).toLocaleString()})

STEP 3: Loan Terms Calculation
━━━━━━━━━━━━━━━━━━━━━━━━━━
Interest Rate: ${offers.interestRate}% p.a.
Tenure: ${offers.tenure} months
Monthly EMI: ₹${Math.round(emi).toLocaleString()}
Total Payable: ₹${Math.round(emi * offers.tenure).toLocaleString()}
            `
          };
        } catch (error) { 
          return { decision: 'error', reason: 'Technical error occurred', creditScore: 0, emi: 0, interestRate: 0, tenure: 36, maxLoan: 0, minLoan: 0 }; 
        }
      }
    },
    sanction: { 
      name: 'Sanction Agent', 
      icon: FileText, 
      color: 'text-orange-600', 
      generateLetter: (userData, decision) => {
        const totalPayable = decision.emi * decision.tenure;
        const totalInterest = totalPayable - userData.loanAmount;
        const processingFee = Math.round(userData.loanAmount * 0.01);
        
        return {
          applicationId: 'APP' + Date.now(), 
          name: userData.name, 
          amount: userData.loanAmount, 
          tenure: decision.tenure, 
          interestRate: decision.interestRate, 
          emi: decision.emi, 
          totalPayable,
          totalInterest,
          processingFee,
          date: new Date().toLocaleDateString(), 
          status: decision.decision,
          sanctionSummary: `
📄 SANCTION LETTER GENERATED
━━━━━━━━━━━━━━━━━━━━━━━━━━

APPLICATION DETAILS:
• Application ID: APP${Date.now()}
• Customer Name: ${userData.name}
• Date: ${new Date().toLocaleDateString()}

LOAN DETAILS:
• Principal Amount: ₹${userData.loanAmount.toLocaleString()}
• Interest Rate: ${decision.interestRate}% p.a.
• Tenure: ${decision.tenure} months (${Math.round(decision.tenure/12)} years)
• Monthly EMI: ₹${decision.emi.toLocaleString()}

PAYMENT BREAKDOWN:
• Total Payable: ₹${totalPayable.toLocaleString()}
• Total Interest: ₹${totalInterest.toLocaleString()}
• Processing Fee: ₹${processingFee.toLocaleString()} (1%)

DISBURSAL:
• Mode: Direct Bank Transfer
• Timeline: Within 24 hours
• Account: Registered bank account

TERMS:
• No prepayment penalty
• Flexible EMI date
• Digital statements
          `
        };
      }
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const addMessage = (type, agent, text) => { setMessages(prev => [...prev, { type, agent, text, timestamp: new Date() }]); };
  const logAgentActivity = (agent, action) => { setAgentActivity(prev => [...prev, { agent, action, timestamp: new Date() }]); };

  const handleSend = async () => {
    if (!input.trim()) return;

    addMessage('user', 'You', input);
    const userInput = input;
    setInput('');
    setIsProcessing(true);

    // Master Agent orchestrates the flow
    await new Promise(r => setTimeout(r, 500));

    try {
      switch (currentStep) {
        case 'name':
          setUserData(prev => ({ ...prev, name: userInput }));
          setCurrentAgent('Master Agent');
          addMessage('system', 'Master Agent', `Nice to meet you, ${userInput}! 👋\n\nHow much loan amount would you like to apply for? (Enter amount in ₹)`);
          setCurrentStep('amount');
          break;

        case 'amount':
          const amount = parseInt(userInput.replace(/[^0-9]/g, ''));
          setUserData(prev => ({ ...prev, loanAmount: amount }));
          setCurrentAgent('Master Agent');
          addMessage('system', 'Master Agent', `Great! What's the purpose of this loan?\n\n(e.g., Home Renovation, Education, Business, Medical)`);
          setCurrentStep('purpose');
          break;

        case 'purpose':
          setUserData(prev => ({ ...prev, purpose: userInput }));
          setCurrentAgent('Master Agent');
          addMessage('system', 'Master Agent', `What's your monthly income? (in ₹)`);
          setCurrentStep('income');
          break;

        case 'income':
          const income = parseInt(userInput.replace(/[^0-9]/g, ''));
          setUserData(prev => ({ ...prev, monthlyIncome: income }));
          
          // Sales Agent evaluates
          setCurrentAgent(agents.sales.name);
          logAgentActivity(agents.sales.name, 'Evaluating loan suitability');
          addMessage('agent', agents.sales.name, `🔍 SALES AGENT ANALYSIS\n━━━━━━━━━━━━━━━━━━━━━━\nAnalyzing your loan request...`);
          
          await new Promise(r => setTimeout(r, 800));
          
          const suitability = agents.sales.guideLoanSelection(userData.loanAmount, income);
          addMessage('agent', agents.sales.name, `📊 ${suitability.message}`);
          
          setCurrentAgent('Master Agent');
          addMessage('system', 'Master Agent', `What's your employment type?\n\n(Salaried / Self-Employed / Business Owner)`);
          setCurrentStep('employment');
          break;

        case 'employment':
          const employmentType = userInput;
          setUserData(prev => ({ ...prev, employmentType: employmentType }));
          
          // Master Agent initiates verification
          setCurrentAgent('Master Agent');
          addMessage('system', 'Master Agent', `Perfect! Let me coordinate with my team of AI agents to process your application...`);
          
          await new Promise(r => setTimeout(r, 1000));

          // Verification Agent
          setCurrentAgent(agents.verification.name);
          logAgentActivity(agents.verification.name, 'Running KYC verification');
          addMessage('agent', agents.verification.name, `🔍 VERIFICATION AGENT\n━━━━━━━━━━━━━━━━━━━━━━\nRunning comprehensive KYC checks...`);
          
          const kycResult = await agents.verification.verify(userData.name, userData);
          addMessage('agent', agents.verification.name, kycResult.verificationDetails);

          await new Promise(r => setTimeout(r, 500));

          // Underwriting Agent
          setCurrentAgent(agents.underwriting.name);
          logAgentActivity(agents.underwriting.name, 'Evaluating creditworthiness');
          addMessage('agent', agents.underwriting.name, `🔍 Checking credit score and eligibility...`);
          
          // Create complete user data object with all values
          const completeUserData = {
            name: userData.name,
            loanAmount: userData.loanAmount,
            purpose: userData.purpose,
            monthlyIncome: userData.monthlyIncome,
            employmentType: employmentType
          };
          
          const underwritingResult = await agents.underwriting.evaluate(completeUserData);
          
          if (underwritingResult.decision === 'error') {
            addMessage('system', 'Master Agent', `An error occurred during evaluation. Please try again.`);
            setCurrentStep('employment');
            break;
          }
          
          addMessage('agent', agents.underwriting.name, `📊 Credit Score: ${underwritingResult.creditScore}\n💰 EMI: ₹${underwritingResult.emi.toLocaleString()}/month\n📈 Interest Rate: ${underwritingResult.interestRate}% p.a.`);

          await new Promise(r => setTimeout(r, 500));

          // Decision handling
          if (underwritingResult.decision === 'approved') {
            // Sanction Agent
            setCurrentAgent(agents.sanction.name);
            logAgentActivity(agents.sanction.name, 'Generating sanction letter');
            addMessage('agent', agents.sanction.name, `📄 SANCTION AGENT\n━━━━━━━━━━━━━━━━━━━━━━\nPreparing your sanction letter...`);
            
            await new Promise(r => setTimeout(r, 1000));
            
            const letter = agents.sanction.generateLetter(completeUserData, underwritingResult);
            setSanctionLetter(letter);
            
            addMessage('agent', agents.sanction.name, letter.sanctionSummary);
            addMessage('agent', agents.sanction.name, `✅ Your loan has been APPROVED! Sanction letter is ready for download.`);
          } else if (underwritingResult.decision === 'conditional') {
            addMessage('system', 'Master Agent', `⚠️ CONDITIONAL APPROVAL\n\n${underwritingResult.reason}\n\nPlease upload your salary slip to proceed.`);
          } else {
            addMessage('system', 'Master Agent', `❌ LOAN REJECTED\n\nReason: ${underwritingResult.reason}\n\nYou may reapply after 3 months or with a lower loan amount.`);
          }

          setCurrentAgent('Master Agent');
          addMessage('system', 'Master Agent', `Thank you for choosing Tata Capital!\n\nWould you like to:\n• Apply for another loan (type "new")\n• Ask questions (type your question)\n• Exit (type "exit")`);
          setCurrentStep('post-approval');
          break;

        case 'post-approval':
          const lowerInput = userInput.toLowerCase();
          
          if (lowerInput === 'new') {
            // Reset for new application
            setUserData({
              name: '',
              loanAmount: 0,
              purpose: '',
              monthlyIncome: 0,
              creditScore: 0,
              employmentType: ''
            });
            setSanctionLetter(null);
            setEmailSent(false);
            setUserEmail('');
            setAgentActivity([]);
            addMessage('system', 'Master Agent', `Great! Let's start a new loan application.\n\nWhat's your name?`);
            setCurrentStep('name');
          } else if (lowerInput === 'exit') {
            addMessage('system', 'Master Agent', `Thank you for using Tata Capital AI! Have a wonderful day! 👋`);
            setCurrentStep('ended');
          } else if (lowerInput.includes('email') || lowerInput.includes('mail') || lowerInput.includes('send')) {
            if (sanctionLetter) {
              addMessage('system', 'Master Agent', `Sure! Please provide your email address to receive the sanction letter.`);
              setCurrentStep('email-input');
            } else {
              addMessage('system', 'Master Agent', `You don't have an approved loan yet. Type "new" to apply for a loan first.`);
            }
          } else {
            // Answer questions intelligently
            let answer = '';
            
            if (lowerInput.includes('interest') || lowerInput.includes('rate')) {
              answer = `Our interest rates start from 10.5% p.a. for customers with excellent credit scores (750+). Rates vary based on:\n• Credit Score\n• Loan Amount\n• Employment Type\n\nWould you like to apply for a loan to get your personalized rate?`;
            } else if (lowerInput.includes('eligib') || lowerInput.includes('qualify')) {
              answer = `To be eligible for a personal loan, you need:\n✓ Credit score above 650\n✓ Monthly income sufficient for EMI\n✓ Valid KYC documents\n✓ EMI should not exceed 50% of your salary\n\nType "new" to check your eligibility instantly!`;
            } else if (lowerInput.includes('document') || lowerInput.includes('kyc')) {
              answer = `Required documents:\n📄 PAN Card\n📄 Aadhaar Card\n📄 Salary Slips (last 3 months)\n📄 Bank Statements (last 6 months)\n\nOur AI system verifies most documents automatically!`;
            } else if (lowerInput.includes('time') || lowerInput.includes('how long') || lowerInput.includes('fast')) {
              answer = `⚡ Our AI-powered system provides:\n• Instant eligibility check\n• Approval in 2-5 minutes\n• Disbursal within 24 hours\n\nThat's the power of Agentic AI! Want to try? Type "new"`;
            } else if (lowerInput.includes('emi') || lowerInput.includes('payment')) {
              answer = `EMI is calculated based on:\n• Loan Amount\n• Interest Rate\n• Tenure (12-60 months)\n\nYour EMI should not exceed 50% of your monthly income. Type "new" to get your EMI calculation!`;
            } else if (lowerInput.includes('reject') || lowerInput.includes('denied')) {
              answer = `Loans may be rejected if:\n• Credit score below 650\n• Loan amount exceeds eligibility\n• EMI exceeds 50% of salary\n• Incomplete documentation\n\nYou can reapply after 3 months or try with a lower amount.`;
            } else if (lowerInput.includes('max') || lowerInput.includes('maximum') || lowerInput.includes('limit')) {
              answer = `Maximum loan amount depends on your monthly income:\n• Typically 10x your monthly income\n• Up to ₹50,00,000 for eligible customers\n• Subject to credit score and eligibility\n\nType "new" to find your maximum eligible amount!`;
            } else if (lowerInput.includes('tenure') || lowerInput.includes('duration') || lowerInput.includes('period')) {
              answer = `Loan tenures available:\n• 12 months (1 year)\n• 24 months (2 years)\n• 36 months (3 years) - Most popular\n• 48 months (4 years)\n• 60 months (5 years)\n\nLonger tenure = Lower EMI but higher total interest.`;
            } else if (lowerInput.includes('credit score') || lowerInput.includes('cibil')) {
              answer = `Credit Score Requirements:\n• 750+: Excellent - Best rates (10.5%)\n• 650-749: Good - Standard rates (12.5%)\n• Below 650: May be rejected\n\nWe check your credit score instantly during application!`;
            } else if (lowerInput.includes('fee') || lowerInput.includes('charge') || lowerInput.includes('cost')) {
              answer = `Our charges:\n• Processing Fee: 1% of loan amount\n• No hidden charges\n• No prepayment penalty\n• GST as applicable\n\nAll fees are disclosed upfront in your sanction letter.`;
            } else {
              answer = `I can help you with questions about:\n• Interest rates & eligibility\n• Required documents\n• EMI calculations\n• Loan tenure options\n• Processing time\n• Fees and charges\n\nOr type "new" to start a loan application!`;
            }
            
            addMessage('system', 'Master Agent', answer);
          }
          break;

        case 'email-input':
          const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
          if (emailRegex.test(userInput)) {
            setUserEmail(userInput);
            addMessage('system', 'Master Agent', `📧 Sending sanction letter to ${userInput}...`);
            await sendEmailSimulation(userInput);
            setCurrentStep('post-approval');
          } else {
            addMessage('system', 'Master Agent', `Please enter a valid email address (e.g., yourname@example.com)`);
          }
          break;

        case 'ended':
          addMessage('system', 'Master Agent', `Session ended. Please refresh to start a new application.`);
          break;

        default:
          if (currentStep === 'post-approval' || currentStep === 'ended') {
            // Already handled above
          } else {
            addMessage('system', 'Master Agent', `I'm here to help! Please follow the prompts to complete your application.`);
          }
      }
    } catch (error) {
      addMessage('system', 'Master Agent', `An error occurred. Please try again.`);
    }

    setIsProcessing(false);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const downloadSanctionLetter = () => {
    if (!sanctionLetter) {
      alert('No sanction letter available. Please complete the loan application first.');
      return;
    }
    
    const status = sanctionLetter.status === 'approved' ? 'APPROVED' : sanctionLetter.status === 'conditional' ? 'CONDITIONAL APPROVAL' : 'REJECTED';
    
    const letterText = `===============================================================
                TATA CAPITAL FINANCIAL SERVICES
                    LOAN SANCTION LETTER
===============================================================

Date: ${sanctionLetter.date}
Application ID: ${sanctionLetter.applicationId}
Status: ${status}

Dear ${sanctionLetter.name},

${sanctionLetter.status === 'approved' ? 
`Congratulations! We are pleased to inform you that your personal loan 
application has been APPROVED by our AI-powered underwriting system.` : 
sanctionLetter.status === 'conditional' ?
`Your loan application has been conditionally approved. Please submit 
the required documents to proceed with final approval.` :
`We regret to inform you that your loan application has been rejected 
at this time. You may reapply after 3 months.`}

===============================================================
                      LOAN DETAILS
===============================================================

Principal Loan Amount       : Rs ${sanctionLetter.amount.toLocaleString()}
Interest Rate              : ${sanctionLetter.interestRate}% per annum
Loan Tenure                : ${sanctionLetter.tenure} months (${Math.round(sanctionLetter.tenure/12)} years)
Monthly EMI                : Rs ${sanctionLetter.emi.toLocaleString()}

===============================================================
                    PAYMENT BREAKDOWN
===============================================================

Total Amount Payable       : Rs ${sanctionLetter.totalPayable.toLocaleString()}
Total Interest Amount      : Rs ${sanctionLetter.totalInterest.toLocaleString()}
Processing Fee (1%)        : Rs ${sanctionLetter.processingFee.toLocaleString()}
GST (18% on processing)    : Rs ${Math.round(sanctionLetter.processingFee * 0.18).toLocaleString()}

===============================================================
                  DISBURSAL INFORMATION
===============================================================

Disbursal Mode            : Direct Bank Transfer (NEFT/RTGS)
Expected Disbursal        : Within 24 hours of document verification
Disbursal Account         : Your registered bank account

===============================================================
                  TERMS & CONDITIONS
===============================================================

1. The loan is subject to submission of required documents
2. EMI will be auto-debited from your registered bank account
3. First EMI due date: ${new Date(Date.now() + 30*24*60*60*1000).toLocaleDateString()}
4. No prepayment charges applicable
5. Late payment charges: Rs 500 per delayed EMI
6. Insurance premium (if applicable) will be added to loan amount
7. Interest rate is fixed for the entire tenure
8. This sanction is valid for 30 days from the date of issue

===============================================================
                  REQUIRED DOCUMENTS
===============================================================

${sanctionLetter.status === 'approved' ? 
`Please submit the following documents within 7 days:
- PAN Card (Copy)
- Aadhaar Card (Copy)  
- Last 3 months salary slips
- Last 6 months bank statements
- Address proof
- 2 passport size photographs
- Cancelled cheque or bank account proof` : 
`Please contact our customer service for reapplication process.`}

===============================================================
                  CONTACT INFORMATION
===============================================================

Customer Care: 1800-123-4567 (Toll Free)
Email: loans@tatacapital.com
Website: www.tatacapital.com

For queries regarding this application, please quote:
Application ID: ${sanctionLetter.applicationId}

===============================================================

${sanctionLetter.status === 'approved' ? 
`Thank you for choosing Tata Capital. We look forward to serving you!` :
`Thank you for your interest in Tata Capital.`}

This is a system-generated document and does not require a signature.
Generated by: AI-Powered Loan Processing System
Processed by: Master-Worker Agentic AI

===============================================================
                      DISCLAIMER
===============================================================

This sanction letter is issued based on the information provided by you.
Any discrepancy found during verification may lead to cancellation of 
the loan. Interest rates and charges are subject to change as per 
company policy. Please read all terms carefully before acceptance.

===============================================================

              (c) ${new Date().getFullYear()} Tata Capital Financial Services Ltd.
                       All Rights Reserved

===============================================================`;
    
    try {
      const blob = new Blob([letterText], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Sanction_Letter_${sanctionLetter.applicationId}_${status.replace(/\s/g, '_')}.txt`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      addMessage('system', 'Master Agent', `✅ Sanction letter downloaded successfully!\n\nFile: Sanction_Letter_${sanctionLetter.applicationId}_${status.replace(/\s/g, '_')}.txt`);
      logAgentActivity('Master Agent', 'Sanction letter downloaded');
    } catch (error) {
      console.error('Download error:', error);
      alert('Error downloading letter. Please try again.');
    }
  };

  const sendEmailSimulation = async (email) => {
    if (!sanctionLetter || !email) return;
    
    await new Promise(r => setTimeout(r, 2000));
    
    const status = sanctionLetter.status === 'approved' ? '✅ APPROVED' : sanctionLetter.status === 'conditional' ? '⚠️ CONDITIONAL' : '❌ REJECTED';
    
    const emailContent = `
═══════════════════════════════════════════════════════════════
                    TATA CAPITAL FINANCIAL SERVICES
                      LOAN SANCTION LETTER
═══════════════════════════════════════════════════════════════

Date: ${sanctionLetter.date}
Application ID: ${sanctionLetter.applicationId}
Status: ${status}

Dear ${sanctionLetter.name},

${sanctionLetter.status === 'approved' ? 
'Congratulations! Your personal loan application has been APPROVED.' : 
sanctionLetter.status === 'conditional' ?
'Your loan application has been conditionally approved.' :
'Your loan application has been rejected at this time.'}

LOAN DETAILS:
Principal Amount: ₹${sanctionLetter.amount.toLocaleString()}
Interest Rate: ${sanctionLetter.interestRate}% p.a.
Tenure: ${sanctionLetter.tenure} months
Monthly EMI: ₹${sanctionLetter.emi.toLocaleString()}
Total Payable: ₹${sanctionLetter.totalPayable.toLocaleString()}

Contact: 1800-123-4567 | loans@tatacapital.com
═══════════════════════════════════════════════════════════════
    `;
    
    // Log the email content for demonstration
    console.log('Email sent to:', email);
    console.log('Email content:', emailContent);
    
    addMessage('system', 'Master Agent', 
      `✅ Sanction letter sent successfully!\n\n` +
      `📧 Sent to: ${email}\n` +
      `📋 Application ID: ${sanctionLetter.applicationId}\n` +
      `✅ Status: ${status}\n\n` +
      `Please check your inbox (may take 2-3 minutes)\n` +
      `Also check spam/junk folder if not found in inbox.`
    );
    
    setEmailSent(true);
    logAgentActivity('Master Agent', `Sanction letter emailed to ${email}`);
  };

  const getAgentColor = (agent) => agent === agents.sales.name ? 'from-blue-500 to-blue-600' : agent === agents.verification.name ? 'from-green-500 to-green-600' : agent === agents.underwriting.name ? 'from-purple-500 to-purple-600' : agent === agents.sanction.name ? 'from-orange-500 to-orange-600' : 'from-indigo-500 to-indigo-600';
  const getAgentIcon = (agent) => agent === agents.sales.name ? CreditCard : agent === agents.verification.name ? UserCheck : agent === agents.underwriting.name ? Shield : agent === agents.sanction.name ? FileText : Bot;

  return (
    <div className="flex h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-indigo-50">
      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <div className="bg-white shadow-lg border-b border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-2">
                <Sparkles className="text-yellow-500" size={28} />
                Agentic AI Loan System
              </h1>
              <p className="text-base text-gray-600 mt-1">Master-Worker Architecture for Instant Approvals</p>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 bg-green-100 rounded-full">
              <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-green-700 font-medium text-sm">Active Agent: {currentAgent}</span>
            </div>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {messages.map((msg, idx) => (
            <div key={idx} className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'} animate-fadeIn`}>
              {msg.type !== 'user' && (
                <div className={`w-12 h-12 bg-gradient-to-br ${getAgentColor(msg.agent)} rounded-2xl flex items-center justify-center mr-3 shadow-lg`}>
                  {React.createElement(getAgentIcon(msg.agent), { className: 'text-white', size: 20 })}
                </div>
              )}
              <div className={`max-w-lg p-5 rounded-3xl shadow-lg ${
                msg.type === 'user' 
                  ? 'bg-gradient-to-br from-blue-500 to-indigo-600 text-white' 
                  : msg.type === 'agent'
                  ? 'bg-gradient-to-br from-purple-50 to-pink-50 border-2 border-purple-200 text-gray-800'
                  : 'bg-white text-gray-800 border border-gray-200'
              }`}>
                {msg.type === 'agent' && (
                  <div className="flex items-center gap-2 mb-2 pb-2 border-b border-purple-200">
                    <span className="text-xs font-bold text-purple-600 uppercase">{msg.agent}</span>
                  </div>
                )}
                <p className="whitespace-pre-line leading-relaxed text-base">{msg.text}</p>
                <p className={`text-xs mt-2 ${msg.type === 'user' ? 'text-blue-100' : 'text-gray-500'}`}>
                  {msg.timestamp.toLocaleTimeString()}
                </p>
              </div>
              {msg.type === 'user' && (
                <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center ml-3 shadow-lg">
                  <User className="text-white" size={20} />
                </div>
              )}
            </div>
          ))}
          
          {isProcessing && (
            <div className="flex justify-start">
              <div className="bg-white p-5 rounded-3xl shadow-lg">
                <div className="flex gap-2">
                  <div className="w-3 h-3 bg-blue-500 rounded-full animate-bounce"></div>
                  <div className="w-3 h-3 bg-purple-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                  <div className="w-3 h-3 bg-pink-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                </div>
              </div>
            </div>
          )}
          
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="bg-white border-t border-gray-200 p-6 shadow-xl">
          <div className="flex gap-3 max-w-4xl mx-auto">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Type your response..."
              className="flex-1 p-4 bg-gray-50 border-2 border-gray-300 rounded-2xl focus:outline-none focus:ring-4 focus:ring-blue-100 focus:border-blue-500 text-base"
              disabled={isProcessing}
            />
            <button
              onClick={handleSend}
              disabled={isProcessing || !input.trim()}
              className="bg-gradient-to-br from-blue-500 to-indigo-600 text-white p-4 rounded-2xl hover:shadow-xl transition-all disabled:opacity-50"
            >
              <Send size={24} />
            </button>
          </div>
        </div>
      </div>

      {/* Agent Activity Panel */}
      <div className="w-96 bg-white border-l border-gray-200 overflow-y-auto">
        <div className="p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
            <Zap className="text-yellow-500" size={20} />
            Agent Activity Log
          </h2>

          {/* Agent Status Cards */}
          <div className="space-y-3 mb-6">
            {[
              { name: 'Master Agent', icon: Bot, color: 'indigo', status: 'active' },
              { name: agents.sales.name, icon: agents.sales.icon, color: 'blue', status: currentAgent === agents.sales.name ? 'active' : 'idle' },
              { name: agents.verification.name, icon: agents.verification.icon, color: 'green', status: currentAgent === agents.verification.name ? 'active' : 'idle' },
              { name: agents.underwriting.name, icon: agents.underwriting.icon, color: 'purple', status: currentAgent === agents.underwriting.name ? 'active' : 'idle' },
              { name: agents.sanction.name, icon: agents.sanction.icon, color: 'orange', status: currentAgent === agents.sanction.name ? 'active' : 'idle' }
            ].map((agent, idx) => (
              <div key={idx} className={`p-3 rounded-xl border-2 ${
                agent.status === 'active' 
                  ? `bg-${agent.color}-50 border-${agent.color}-300` 
                  : 'bg-gray-50 border-gray-200'
              }`}>
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 bg-gradient-to-br from-${agent.color}-500 to-${agent.color}-600 rounded-xl flex items-center justify-center`}>
                    {React.createElement(agent.icon, { className: 'text-white', size: 18 })}
                  </div>
                  <div className="flex-1">
                    <div className="font-semibold text-sm text-gray-800">{agent.name}</div>
                    <div className="flex items-center gap-1 mt-1">
                      <div className={`w-2 h-2 rounded-full ${agent.status === 'active' ? 'bg-green-500' : 'bg-gray-400'}`}></div>
                      <span className="text-xs text-gray-600">{agent.status}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Activity Timeline */}
          <div className="border-t border-gray-200 pt-4">
            <h3 className="text-sm font-bold text-gray-600 mb-3 uppercase">Timeline</h3>
            <div className="space-y-3">
              {agentActivity.map((activity, idx) => (
                <div key={idx} className="flex gap-3">
                  <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                  <div className="flex-1">
                    <div className="text-sm font-medium text-gray-800">{activity.agent}</div>
                    <div className="text-xs text-gray-600">{activity.action}</div>
                    <div className="text-xs text-gray-400">{activity.timestamp.toLocaleTimeString()}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Credit Score Breakdown */}
          {creditScoreBreakdown && (
            <div className="mt-6 p-4 bg-purple-50 border-2 border-purple-300 rounded-xl">
              <div className="flex items-center gap-2 mb-3">
                <Shield className="text-purple-600" size={20} />
                <span className="text-sm font-bold text-purple-700">Credit Score Breakdown</span>
              </div>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-gray-600">Base Score:</span>
                  <span className="font-semibold text-gray-800">600</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Employment:</span>
                  <span className="font-semibold text-green-600">+{creditScoreBreakdown.employmentType}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Income Level:</span>
                  <span className="font-semibold text-green-600">+{creditScoreBreakdown.incomeLevel}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Loan-to-Income:</span>
                  <span className="font-semibold text-green-600">+{creditScoreBreakdown.loanToIncomeRatio}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Purpose:</span>
                  <span className="font-semibold text-green-600">+{creditScoreBreakdown.purposeScore}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Payment History:</span>
                  <span className="font-semibold text-green-600">+{creditScoreBreakdown.randomFactor}</span>
                </div>
                <div className="border-t border-purple-200 pt-2 mt-2 flex justify-between">
                  <span className="text-gray-800 font-bold">Total Score:</span>
                  <span className="font-bold text-purple-600">
                    {600 + creditScoreBreakdown.employmentType + creditScoreBreakdown.incomeLevel + 
                     creditScoreBreakdown.loanToIncomeRatio + creditScoreBreakdown.purposeScore + 
                     creditScoreBreakdown.randomFactor}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Sanction Letter Download */}
          {sanctionLetter && (
            <div className="mt-6 p-4 bg-green-50 border-2 border-green-300 rounded-xl">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-bold text-green-700">Sanction Letter Ready</span>
                <CheckCircle className="text-green-600" size={20} />
              </div>
              <button
                onClick={downloadSanctionLetter}
                className="w-full mt-2 bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700 transition-all flex items-center justify-center gap-2"
              >
                <Download size={18} />
                Download Letter
              </button>
              
              {!emailSent && (
                <div className="mt-3">
                  <p className="text-xs text-gray-600 mb-2">Want it via email?</p>
                  <button
                    onClick={() => {
                      addMessage('user', 'You', 'Send to my email');
                      setInput('');
                      addMessage('system', 'Master Agent', `Sure! Please provide your email address.`);
                      setCurrentStep('email-input');
                    }}
                    className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-all text-sm"
                  >
                    📧 Email Me
                  </button>
                </div>
              )}
              
              {emailSent && (
                <div className="mt-3 p-2 bg-blue-50 border border-blue-200 rounded-lg">
                  <p className="text-xs text-blue-700">✅ Sent to {userEmail}</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <style jsx>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out;
        }
      `}</style>
    </div>
  );
};

export default AgenticLoanSystem;