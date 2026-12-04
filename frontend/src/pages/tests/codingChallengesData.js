// Practical assessment configuration and instruction metadata
export const PRACTICAL_ASSESSMENT_INFO = {
  title: "Web Developer Practical Assessment (Bug-Fix & Refactoring)",
  timeLimitMinutes: 45,
  timeLimitSeconds: 45 * 60,
  stack: ["PHP (PDO / MySQL)", "HTML5", "JavaScript (Fetch API)", "Tailwind CSS"],
  bugs: [
    {
      id: "bug1",
      number: "Bug #1",
      title: "Security Vulnerability (PHP)",
      category: "Backend & Security",
      file: "api.php",
      issue: "The insert query in action=add_lead directly concatenates user input strings into the SQL query, leaving the system exposed to SQL Injection.",
      task: "Refactor the query to use secure PDO Prepared Statements with parameter binding."
    },
    {
      id: "bug2",
      number: "Bug #2",
      title: "Form Behavior & Submission (JavaScript)",
      category: "Frontend & DOM",
      file: "index.html",
      issue: "When clicking 'Submit Lead', the entire browser page reloads instantly, disrupting the single-page application experience.",
      task: "Prevent the default browser reload so the form submits smoothly via fetch() and updates the table dynamically."
    },
    {
      id: "bug3",
      number: "Bug #3",
      title: "Responsive Layout Defect (Tailwind CSS)",
      category: "UI & Responsive Styling",
      file: "index.html",
      issue: "On mobile screens or smaller laptops, the main card overflows horizontally off the screen.",
      task: "Use responsive Tailwind CSS utilities (e.g. w-full, max-w-*, mx-auto) so the layout looks centered and looks great on both mobile and desktop."
    }
  ],
  runLocally: {
    database: [
      "Import schema.sql into your local MySQL / phpMyAdmin.",
      "If needed, adjust database credentials in db.php (Default: root / empty password)."
    ],
    serverOptions: [
      {
        option: "Option A (XAMPP)",
        instruction: "Place the candidate-files folder in C:/xampp/htdocs/ and visit http://localhost/candidate-files/",
        url: "http://localhost/candidate-files/"
      },
      {
        option: "Option B (PHP CLI)",
        instruction: "Open terminal in this folder and run: php -S localhost:8000",
        url: "http://localhost:8000/index.html",
        command: "php -S localhost:8000"
      }
    ]
  },
  checklist: [
    { id: "check_reload", label: "Adding a lead works without the page reloading." },
    { id: "check_prepend", label: "New leads appear at the top of the table." },
    { id: "check_sqli", label: "The SQL query is safe from injection." },
    { id: "check_responsive", label: "The page looks centered and responsive on all screen sizes." }
  ]
};
