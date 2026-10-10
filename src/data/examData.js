// ── EXAM DATA ─────────────────────────────────────
// Each course has 10 multiple choice questions
// Each correct answer = 2 marks → total = 20 marks
// Time limit = 20 minutes (1200 seconds)

export const exams = [
  // ─────────────────────────────────────────────────
  // COURSE 1: Full Stack Web Development
  // ─────────────────────────────────────────────────
  {
    id: 1,
    courseId: 1,
    courseName: 'Full Stack Web Development',
    timeLimit: 1200, // 20 minutes in seconds
    totalMarks: 20,
    thumnailUrl: '/src/image/laptop.jfif',
    questions: [
      {
        id: 1,
        question: 'What does HTML stand for?',
        options: [
          'Hyper Text Markup Language',
          'High Tech Modern Language',
          'Hyper Transfer Markup Logic',
          'Home Tool Markup Language',
        ],
        correct: 0,
        explanation: 'HTML stands for Hyper Text Markup Language. It is the standard language used to create web pages.',
      },
      {
        id: 2,
        question: 'Which CSS property is used to change the text color?',
        options: ['font-color', 'text-color', 'color', 'foreground-color'],
        correct: 2,
        explanation: 'The "color" property in CSS is used to set the color of text content.',
      },
      {
        id: 3,
        question: 'What is the correct way to declare a variable in JavaScript (ES6)?',
        options: ['var x = 5', 'let x = 5', 'variable x = 5', 'int x = 5'],
        correct: 1,
        explanation: '"let" is the modern ES6 way to declare a block-scoped variable. "var" is older and has function scope.',
      },
      {
        id: 4,
        question: 'Which of the following is NOT a React hook?',
        options: ['useState', 'useEffect', 'useHistory', 'useComponent'],
        correct: 3,
        explanation: 'useComponent does not exist. The standard React hooks are useState, useEffect, useContext, useHistory (React Router), etc.',
      },
      {
        id: 5,
        question: 'What does CSS stand for?',
        options: [
          'Computer Style Sheets',
          'Cascading Style Sheets',
          'Creative Style Syntax',
          'Colorful Style Sheets',
        ],
        correct: 1,
        explanation: 'CSS stands for Cascading Style Sheets. It describes how HTML elements should be displayed.',
      },
      {
        id: 6,
        question: 'Which HTTP method is used to send data to a server to create a resource?',
        options: ['GET', 'PUT', 'POST', 'DELETE'],
        correct: 2,
        explanation: 'POST is used to send data to the server to create a new resource. GET retrieves data, PUT updates, DELETE removes.',
      },
      {
        id: 7,
        question: 'What is Node.js?',
        options: [
          'A front-end JavaScript framework',
          'A database management system',
          'A JavaScript runtime built on Chrome\'s V8 engine',
          'A CSS preprocessor',
        ],
        correct: 2,
        explanation: 'Node.js is a JavaScript runtime environment built on Chrome\'s V8 engine that allows running JavaScript on the server side.',
      },
      {
        id: 8,
        question: 'Which tag is used to create a hyperlink in HTML?',
        options: ['<link>', '<a>', '<href>', '<url>'],
        correct: 1,
        explanation: 'The <a> (anchor) tag is used to create hyperlinks in HTML. The href attribute specifies the link destination.',
      },
      {
        id: 9,
        question: 'What is the purpose of the "useEffect" hook in React?',
        options: [
          'To manage component state',
          'To perform side effects in function components',
          'To create reusable UI components',
          'To handle form validation',
        ],
        correct: 1,
        explanation: 'useEffect is used to perform side effects (like data fetching, subscriptions, or DOM manipulation) in function components.',
      },
      {
        id: 10,
        question: 'Which symbol is used to select an element by ID in CSS?',
        options: ['.', '#', '*', '@'],
        correct: 1,
        explanation: 'The # symbol is used to select elements by their ID in CSS. For example: #myId { color: red; }',
      },
    ],
  },

  // ─────────────────────────────────────────────────
  // COURSE 2: UI/UX Design Masterclass
  // ─────────────────────────────────────────────────
  {
    id: 2,
    courseId: 2,
    courseName: 'UI/UX Design Masterclass',
    timeLimit: 1200,
    totalMarks: 20,
    questions: [
      {
        id: 1,
        question: 'What does UX stand for?',
        options: ['User Experience', 'Universal Exchange', 'Unified Extension', 'User Extension'],
        correct: 0,
        explanation: 'UX stands for User Experience. It focuses on how users interact with and experience a product.',
      },
      {
        id: 2,
        question: 'What is the purpose of wireframing in UI/UX design?',
        options: [
          'To add final colors and images',
          'To create a low-fidelity visual layout before development',
          'To write code for the interface',
          'To conduct user interviews',
        ],
        correct: 1,
        explanation: 'Wireframing creates a basic visual guide that represents the layout and structure of an interface before full design or development.',
      },
      {
        id: 3,
        question: 'Which principle states that related items should be placed near each other?',
        options: ['Contrast', 'Repetition', 'Proximity', 'Alignment'],
        correct: 2,
        explanation: 'The Proximity principle in design means that related elements should be grouped close together to show their relationship.',
      },
      {
        id: 4,
        question: 'What is a persona in UX design?',
        options: [
          'A type of wireframe tool',
          'A fictional character representing a user segment',
          'A design color palette',
          'A prototype testing method',
        ],
        correct: 1,
        explanation: 'A persona is a fictional, research-based character that represents a group of similar users, used to guide design decisions.',
      },
      {
        id: 5,
        question: 'What does "affordance" mean in UX design?',
        options: [
          'The cost of a design tool',
          'A visual clue that hints at how an element can be used',
          'The loading speed of a page',
          'A type of animation',
        ],
        correct: 1,
        explanation: 'Affordance refers to design properties that signal how an interface element should be used — like a button that looks "clickable".',
      },
      {
        id: 6,
        question: 'What is the main tool used in this course for UI design?',
        options: ['Adobe XD', 'Sketch', 'Figma', 'Photoshop'],
        correct: 2,
        explanation: 'Figma is the primary design tool covered in this course. It is a cloud-based tool for UI/UX design and prototyping.',
      },
      {
        id: 7,
        question: 'What is a "design system"?',
        options: [
          'A collection of reusable components and guidelines for consistent design',
          'A software for creating animations',
          'A user testing platform',
          'A type of grid layout',
        ],
        correct: 0,
        explanation: 'A design system is a set of reusable components, patterns, and guidelines that ensure consistent design across a product.',
      },
      {
        id: 8,
        question: 'What does "high-fidelity prototype" mean?',
        options: [
          'A rough sketch on paper',
          'A basic wireframe with no styling',
          'A detailed, realistic mockup close to the final product',
          'A voice prototype',
        ],
        correct: 2,
        explanation: 'A high-fidelity prototype is a detailed and realistic representation of the final product, including real content, colors, and interactions.',
      },
      {
        id: 9,
        question: 'Which of these is a usability heuristic by Jakob Nielsen?',
        options: [
          'Use many colors for engagement',
          'Error prevention',
          'Always use animations',
          'Limit navigation to 3 levels',
        ],
        correct: 1,
        explanation: '"Error prevention" is one of Nielsen\'s 10 usability heuristics. It means designing to prevent problems from occurring in the first place.',
      },
      {
        id: 10,
        question: 'What is the difference between UI and UX?',
        options: [
          'They are the same thing',
          'UI is about look and feel; UX is about the overall experience',
          'UX is about visuals; UI is about functionality',
          'UI is only for mobile; UX is only for web',
        ],
        correct: 1,
        explanation: 'UI (User Interface) focuses on visual design elements. UX (User Experience) focuses on the overall feel and ease of the interaction.',
      },
    ],
  },

  // ─────────────────────────────────────────────────
  // COURSE 3: Machine Learning with Python
  // ─────────────────────────────────────────────────
  {
    id: 3,
    courseId: 3,
    courseName: 'Machine Learning with Python',
    timeLimit: 1200,
    totalMarks: 20,
    questions: [
      {
        id: 1,
        question: 'What is supervised learning?',
        options: [
          'Learning without any data',
          'Learning from labeled input-output pairs',
          'Learning by exploring without labels',
          'Learning from human feedback only',
        ],
        correct: 1,
        explanation: 'Supervised learning uses labeled training data where the algorithm learns from input-output pairs to make predictions.',
      },
      {
        id: 2,
        question: 'Which Python library is commonly used for numerical computing in ML?',
        options: ['Django', 'NumPy', 'Flask', 'BeautifulSoup'],
        correct: 1,
        explanation: 'NumPy is the fundamental package for numerical computing in Python, providing support for arrays and mathematical operations.',
      },
      {
        id: 3,
        question: 'What does "overfitting" mean in machine learning?',
        options: [
          'The model performs well on training data but poorly on new data',
          'The model is too simple to learn patterns',
          'The model uses too little data',
          'The model trains too slowly',
        ],
        correct: 0,
        explanation: 'Overfitting occurs when a model memorizes training data too well and fails to generalize to unseen data.',
      },
      {
        id: 4,
        question: 'What is a "feature" in machine learning?',
        options: [
          'A type of neural network',
          'An individual measurable property used as input for a model',
          'The output prediction of a model',
          'A Python function',
        ],
        correct: 1,
        explanation: 'A feature is an individual measurable variable or characteristic used as input to train a machine learning model.',
      },
      {
        id: 5,
        question: 'Which algorithm is used for classification tasks?',
        options: [
          'Linear Regression',
          'K-Means Clustering',
          'Decision Tree',
          'Principal Component Analysis',
        ],
        correct: 2,
        explanation: 'Decision Tree is a classification algorithm. Linear Regression predicts continuous values. K-Means and PCA are unsupervised methods.',
      },
      {
        id: 6,
        question: 'What is the purpose of the "train_test_split" function in scikit-learn?',
        options: [
          'To clean missing data',
          'To split data into training and testing sets',
          'To normalize feature values',
          'To select important features',
        ],
        correct: 1,
        explanation: 'train_test_split divides the dataset into training data (to learn from) and testing data (to evaluate performance).',
      },
      {
        id: 7,
        question: 'What does "accuracy" measure in a classification model?',
        options: [
          'The speed of prediction',
          'The number of training samples',
          'The proportion of correctly classified instances',
          'The size of the model',
        ],
        correct: 2,
        explanation: 'Accuracy is the proportion of correct predictions out of all predictions: (Correct predictions / Total predictions) × 100.',
      },
      {
        id: 8,
        question: 'Which Python library provides tools for data manipulation and analysis?',
        options: ['TensorFlow', 'Keras', 'Pandas', 'Matplotlib'],
        correct: 2,
        explanation: 'Pandas provides data structures like DataFrames for data manipulation and analysis. It is essential for data preprocessing in ML.',
      },
      {
        id: 9,
        question: 'What is a neural network?',
        options: [
          'A type of database',
          'A computing system loosely modeled on the human brain',
          'A data visualization tool',
          'A type of sorting algorithm',
        ],
        correct: 1,
        explanation: 'A neural network is a computing system inspired by biological neural networks in the human brain, used to recognize patterns.',
      },
      {
        id: 10,
        question: 'What is "unsupervised learning"?',
        options: [
          'Learning with labeled data',
          'Learning with a teacher present',
          'Finding patterns in data without predefined labels',
          'Learning from reinforcement signals',
        ],
        correct: 2,
        explanation: 'Unsupervised learning finds hidden patterns or groupings in data without labeled responses. K-Means clustering is an example.',
      },
    ],
  },

  // ─────────────────────────────────────────────────
  // COURSE 4: Digital Marketing Strategy
  // ─────────────────────────────────────────────────
  {
    id: 4,
    courseId: 4,
    courseName: 'Digital Marketing Strategy',
    timeLimit: 1200,
    totalMarks: 20,
    questions: [
      {
        id: 1,
        question: 'What does SEO stand for?',
        options: [
          'Social Engagement Optimization',
          'Search Engine Optimization',
          'Site Enhancement Operation',
          'Structured Email Outreach',
        ],
        correct: 1,
        explanation: 'SEO stands for Search Engine Optimization — improving a website\'s visibility in search engine results pages.',
      },
      {
        id: 2,
        question: 'What is a "conversion rate" in digital marketing?',
        options: [
          'The number of website visitors per day',
          'The percentage of visitors who take a desired action',
          'The cost of running an ad campaign',
          'The number of social media followers',
        ],
        correct: 1,
        explanation: 'Conversion rate is the percentage of users who complete a desired action (like buying a product or signing up) out of total visitors.',
      },
      {
        id: 3,
        question: 'Which platform is best known for B2B marketing?',
        options: ['Instagram', 'TikTok', 'LinkedIn', 'Snapchat'],
        correct: 2,
        explanation: 'LinkedIn is the leading platform for B2B (business-to-business) marketing due to its professional user base.',
      },
      {
        id: 4,
        question: 'What does CPC stand for in paid advertising?',
        options: ['Cost Per Click', 'Content Per Channel', 'Campaign Page Count', 'Creative Pay Cost'],
        correct: 0,
        explanation: 'CPC means Cost Per Click — the amount you pay each time someone clicks on your advertisement.',
      },
      {
        id: 5,
        question: 'What is "email segmentation"?',
        options: [
          'Deleting old email subscribers',
          'Sending the same email to all subscribers',
          'Dividing email list into groups for targeted campaigns',
          'Adding images to emails',
        ],
        correct: 2,
        explanation: 'Email segmentation divides your email list into smaller groups based on criteria like behavior or demographics for more relevant messaging.',
      },
      {
        id: 6,
        question: 'What is a "landing page"?',
        options: [
          'The homepage of a website',
          'A standalone page created for a specific marketing campaign',
          'The last page a user visits',
          'A page that shows error messages',
        ],
        correct: 1,
        explanation: 'A landing page is a dedicated web page designed specifically to receive traffic from a marketing campaign with a single call-to-action.',
      },
      {
        id: 7,
        question: 'Which metric measures the return on investment for marketing activities?',
        options: ['CTR', 'ROI', 'CPM', 'CPA'],
        correct: 1,
        explanation: 'ROI (Return on Investment) measures the profitability of marketing activities by comparing revenue generated to the cost of the campaign.',
      },
      {
        id: 8,
        question: 'What is "organic traffic"?',
        options: [
          'Traffic from paid advertisements',
          'Visitors who come from social media only',
          'Visitors who find your site through unpaid search results',
          'Traffic from email campaigns',
        ],
        correct: 2,
        explanation: 'Organic traffic refers to visitors who find your website through unpaid search engine results, as opposed to paid ads.',
      },
      {
        id: 9,
        question: 'What is the purpose of A/B testing in marketing?',
        options: [
          'To compare two versions of content to see which performs better',
          'To create two different websites',
          'To test email security',
          'To split a team into two groups',
        ],
        correct: 0,
        explanation: 'A/B testing compares two versions of a webpage, email, or ad to determine which one performs better with your audience.',
      },
      {
        id: 10,
        question: 'What does "CTR" stand for?',
        options: ['Content Transfer Rate', 'Click-Through Rate', 'Customer Tracking Report', 'Campaign Total Reach'],
        correct: 1,
        explanation: 'CTR (Click-Through Rate) is the percentage of people who click on a link or ad out of the total who viewed it.',
      },
    ],
  },

  // ─────────────────────────────────────────────────
  // COURSE 5: Cybersecurity Essentials
  // ─────────────────────────────────────────────────
  {
    id: 5,
    courseId: 5,
    courseName: 'Cybersecurity Essentials',
    timeLimit: 1200,
    totalMarks: 20,
    questions: [
      {
        id: 1,
        question: 'What is phishing?',
        options: [
          'A type of network protocol',
          'A fraudulent attempt to steal sensitive information by posing as a trusted entity',
          'A method of encrypting data',
          'A tool for scanning networks',
        ],
        correct: 1,
        explanation: 'Phishing is a cyberattack where attackers disguise themselves as trusted sources to trick users into revealing passwords or personal data.',
      },
      {
        id: 2,
        question: 'What does "encryption" do?',
        options: [
          'Deletes sensitive files',
          'Converts data into a coded format to prevent unauthorized access',
          'Speeds up network connections',
          'Detects malware on a device',
        ],
        correct: 1,
        explanation: 'Encryption converts readable data into a coded format that can only be decoded with the correct key, protecting it from unauthorized access.',
      },
      {
        id: 3,
        question: 'What is a firewall?',
        options: [
          'A physical barrier in a data center',
          'A network security system that monitors and controls traffic',
          'A type of malware',
          'A backup system for files',
        ],
        correct: 1,
        explanation: 'A firewall is a network security device or software that monitors and controls incoming and outgoing network traffic based on security rules.',
      },
      {
        id: 4,
        question: 'What is "two-factor authentication" (2FA)?',
        options: [
          'Using two passwords for one account',
          'A login method requiring two forms of verification',
          'Having two separate accounts',
          'A backup email address',
        ],
        correct: 1,
        explanation: '2FA adds an extra layer of security by requiring a second form of verification (like an OTP) in addition to a password.',
      },
      {
        id: 5,
        question: 'What is a "DDoS attack"?',
        options: [
          'An attack that steals passwords',
          'Flooding a server with traffic to make it unavailable',
          'Installing malware through USB',
          'Intercepting encrypted messages',
        ],
        correct: 1,
        explanation: 'A DDoS (Distributed Denial of Service) attack overwhelms a server with massive traffic from multiple sources, making it unavailable.',
      },
      {
        id: 6,
        question: 'What is "malware"?',
        options: [
          'Software designed to harm or exploit computer systems',
          'A type of hardware device',
          'A network monitoring tool',
          'An antivirus program',
        ],
        correct: 0,
        explanation: 'Malware is malicious software designed to disrupt, damage, or gain unauthorized access to computer systems. It includes viruses and ransomware.',
      },
      {
        id: 7,
        question: 'What does "VPN" stand for?',
        options: [
          'Virtual Private Network',
          'Verified Public Node',
          'Visual Proxy Navigator',
          'Variable Protocol Network',
        ],
        correct: 0,
        explanation: 'VPN stands for Virtual Private Network. It creates an encrypted tunnel between your device and the internet for secure, private browsing.',
      },
      {
        id: 8,
        question: 'What is "social engineering" in cybersecurity?',
        options: [
          'Building social media platforms',
          'Manipulating people into revealing confidential information',
          'Engineering software for social networks',
          'Analyzing social media traffic',
        ],
        correct: 1,
        explanation: 'Social engineering manipulates humans (not systems) into giving up confidential info, often through deception or psychological tactics.',
      },
      {
        id: 9,
        question: 'Which of the following is a strong password?',
        options: ['password123', 'john1990', 'Tr#9kL$2mQ!', 'abc123'],
        correct: 2,
        explanation: 'A strong password uses a mix of uppercase, lowercase, numbers, and special characters and is not a common word or personal info.',
      },
      {
        id: 10,
        question: 'What is "penetration testing"?',
        options: [
          'Testing network speed',
          'Authorized simulated attacks to find security vulnerabilities',
          'Installing security patches',
          'Monitoring server performance',
        ],
        correct: 1,
        explanation: 'Penetration testing (pen testing) involves authorized simulated cyberattacks on a system to identify and fix security vulnerabilities.',
      },
    ],
  },

  // ─────────────────────────────────────────────────
  // COURSE 6: Data Analytics with Power BI
  // ─────────────────────────────────────────────────
  {
    id: 6,
    courseId: 6,
    courseName: 'Data Analytics with Power BI',
    timeLimit: 1200,
    totalMarks: 20,
    questions: [
      {
        id: 1,
        question: 'What is Power BI?',
        options: [
          'A programming language',
          'A business analytics tool by Microsoft for data visualization',
          'A database management system',
          'An email marketing platform',
        ],
        correct: 1,
        explanation: 'Power BI is a business analytics tool by Microsoft that turns data from various sources into interactive visualizations and dashboards.',
      },
      {
        id: 2,
        question: 'What does DAX stand for in Power BI?',
        options: [
          'Data Analysis Expressions',
          'Database Access Extension',
          'Dynamic Aggregation XML',
          'Data Automation Exchange',
        ],
        correct: 0,
        explanation: 'DAX stands for Data Analysis Expressions — a formula language used in Power BI to create custom calculations and measures.',
      },
      {
        id: 3,
        question: 'What is a "measure" in Power BI?',
        options: [
          'A type of chart',
          'A calculation performed on data in a model',
          'A filter applied to a report',
          'A connection to a data source',
        ],
        correct: 1,
        explanation: 'A measure is a DAX calculation that computes values dynamically based on context, like SUM, AVERAGE, or custom formulas.',
      },
      {
        id: 4,
        question: 'What chart type is best for showing trends over time?',
        options: ['Pie chart', 'Bar chart', 'Line chart', 'Scatter plot'],
        correct: 2,
        explanation: 'A line chart is best for displaying data trends over a continuous time period, clearly showing increases, decreases, and patterns.',
      },
      {
        id: 5,
        question: 'What is a "slicer" in Power BI?',
        options: [
          'A tool to cut data files',
          'A visual filter that users can interact with on a report',
          'A type of database connection',
          'A formula for splitting text',
        ],
        correct: 1,
        explanation: 'A slicer is an interactive visual filter in Power BI that allows report viewers to filter data by selecting specific values.',
      },
      {
        id: 6,
        question: 'What is the purpose of data cleaning?',
        options: [
          'To delete all data from a database',
          'To fix or remove incorrect, incomplete, or duplicate data',
          'To add more data to a dataset',
          'To export data to Excel',
        ],
        correct: 1,
        explanation: 'Data cleaning removes or fixes errors, duplicates, and inconsistencies to ensure the dataset is accurate and reliable for analysis.',
      },
      {
        id: 7,
        question: 'What file format does Power BI Desktop save as?',
        options: ['.xlsx', '.csv', '.pbix', '.pptx'],
        correct: 2,
        explanation: 'Power BI Desktop saves files in the .pbix format, which contains the data model, queries, reports, and dashboards.',
      },
      {
        id: 8,
        question: 'What is a "KPI" in data analytics?',
        options: [
          'Key Performance Indicator',
          'Knowledge Processing Index',
          'Kernel Program Interface',
          'Key Platform Integration',
        ],
        correct: 0,
        explanation: 'KPI (Key Performance Indicator) is a measurable value that shows how effectively an organization is achieving its key objectives.',
      },
      {
        id: 9,
        question: 'Which of these is NOT a data source Power BI can connect to?',
        options: ['Excel', 'SQL Server', 'Google Sheets', 'Adobe Photoshop'],
        correct: 3,
        explanation: 'Power BI can connect to Excel, SQL Server, Google Sheets, and many more sources. Adobe Photoshop is a design tool, not a data source.',
      },
      {
        id: 10,
        question: 'What does "data visualization" mean?',
        options: [
          'Deleting old data',
          'Presenting data graphically to make it easier to understand',
          'Writing code to process data',
          'Storing data in a cloud database',
        ],
        correct: 1,
        explanation: 'Data visualization is the graphical representation of data using charts, graphs, and dashboards to help people understand patterns and insights.',
      },
    ],
  },
]

// ── Helper: get exam by courseId ──────────────────
export function getExamByCourseId(courseId) {
  return exams.find(e => e.courseId === courseId) || null
}
