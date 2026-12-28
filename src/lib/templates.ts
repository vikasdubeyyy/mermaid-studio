import type { MermaidTheme } from "../types";

export interface DiagramTemplate {
  id: string;
  label: string;
  code: string;
  theme?: MermaidTheme;
}

export const TEMPLATES: DiagramTemplate[] = [
  {
    id: "flowchart",
    label: "Flowchart",
    code: `flowchart TD
    A[Start] --> B{Is it working?}
    B -- Yes --> C[Ship it]
    B -- No --> D[Debug]
    D --> B
    C --> E[Celebrate]
`,
  },
  {
    id: "architecture",
    label: "Architecture (lavender)",
    theme: "lavender",
    code: `flowchart TD
    subgraph entry [Entry and editing]
        app["App shell<br/>App.tsx"]
        editor["Code editor<br/>CodeEditor.tsx"]
        templates["Template menu<br/>templates.ts"]
    end
    subgraph render [Rendering]
        preview["Live preview<br/>DiagramPreview.tsx"]
        theme["Theme styling<br/>lavender.ts"]
    end
    subgraph keep [Keeping work]
        store["Saved diagrams<br/>storage.ts"]
        link["Share link<br/>urlShare.ts"]
    end
    subgraph out [Export]
        svg["SVG file<br/>exportImage.ts"]
        png["PNG file<br/>svgToPng.ts"]
    end

    app -->|opens| editor
    app -->|offers| templates
    templates -.->|fills| editor
    editor -->|sends code| preview
    preview -->|restyles| theme
    app -->|saves to| store
    app -.->|encodes| link
    preview -->|hands over| svg
    svg -->|rasterises| png
`,
  },
  {
    id: "sequence",
    label: "Sequence diagram",
    code: `sequenceDiagram
    participant Alice
    participant Bob
    Alice->>Bob: Hi Bob, got a minute?
    Bob-->>Alice: Sure, what's up?
    Alice->>Bob: Can you review my PR?
    Bob-->>Alice: On it.
`,
  },
  {
    id: "class",
    label: "Class diagram",
    code: `classDiagram
    class Animal {
      +String name
      +makeSound()
    }
    class Dog {
      +fetch()
    }
    Animal <|-- Dog
`,
  },
  {
    id: "er",
    label: "Entity relationship",
    code: `erDiagram
    CUSTOMER ||--o{ ORDER : places
    ORDER ||--|{ LINE_ITEM : contains
    CUSTOMER {
      string name
      string email
    }
    ORDER {
      int id
      date placedAt
    }
`,
  },
  {
    id: "gantt",
    label: "Gantt chart",
    code: `gantt
    title Project Plan
    dateFormat YYYY-MM-DD
    section Design
    Wireframes       :a1, 2026-08-01, 5d
    section Build
    Implementation    :a2, after a1, 10d
    section Launch
    QA & Ship         :a3, after a2, 3d
`,
  },
  {
    id: "state",
    label: "State diagram",
    code: `stateDiagram-v2
    [*] --> Idle
    Idle --> Loading: fetch
    Loading --> Success: resolve
    Loading --> Error: reject
    Success --> [*]
    Error --> Idle: retry
`,
  },
  {
    id: "mindmap",
    label: "Mindmap",
    code: `mindmap
  root((Project))
    Ideas
      Feature A
      Feature B
    Risks
      Timeline
      Scope
    Team
      Design
      Engineering
`,
  },
  {
    id: "pie",
    label: "Pie chart",
    code: `pie title Browser share
    "Chrome" : 65
    "Safari" : 18
    "Firefox" : 9
    "Other" : 8
`,
  },
  {
    id: "journey",
    label: "User journey",
    code: `journey
    title My working day
    section Go to work
      Make tea: 5: Me
      Go upstairs: 3: Me
      Do work: 1: Me, Cat
    section Go home
      Go downstairs: 5: Me
      Sit down: 5: Me
`,
  },
  {
    id: "gitgraph",
    label: "Git graph",
    code: `gitGraph
    commit
    branch develop
    checkout develop
    commit
    commit
    checkout main
    merge develop
    commit
`,
  },
  {
    id: "requirement",
    label: "Requirement diagram",
    code: `requirementDiagram
    requirement login_req {
      id: 1
      text: users can log in with email
      risk: medium
      verifymethod: test
    }
    element login_form {
      type: simulation
    }
    login_form - satisfies -> login_req
`,
  },
  {
    id: "quadrant",
    label: "Quadrant chart",
    code: `quadrantChart
    title Reach and engagement of campaigns
    x-axis Low Reach --> High Reach
    y-axis Low Engagement --> High Engagement
    quadrant-1 Expand
    quadrant-2 Promote
    quadrant-3 Re-evaluate
    quadrant-4 Improve
    Campaign A: [0.3, 0.6]
    Campaign B: [0.75, 0.8]
    Campaign C: [0.2, 0.2]
`,
  },
  {
    id: "c4",
    label: "C4 context",
    code: `C4Context
    title System context diagram
    Person(customer, "Customer", "A user of the platform")
    System(system, "Our System", "Does the useful thing")
    System_Ext(email, "Email system", "Sends notifications")
    Rel(customer, system, "Uses")
    Rel(system, email, "Sends emails via")
`,
  },
  {
    id: "timeline",
    label: "Timeline",
    code: `timeline
    title Product timeline
    2024 : Idea
         : Prototype
    2025 : Private beta
         : Public launch
    2026 : v2
`,
  },
  {
    id: "xychart",
    label: "XY chart",
    code: `xychart-beta
    title "Monthly revenue"
    x-axis [jan, feb, mar, apr, may]
    y-axis "Revenue ($k)" 0 --> 100
    bar [40, 55, 60, 72, 90]
    line [40, 55, 60, 72, 90]
`,
  },
  {
    id: "sankey",
    label: "Sankey diagram",
    code: `sankey-beta
    Visitors,Signed up,420
    Visitors,Bounced,1580
    Signed up,Activated,310
    Signed up,Churned,110
`,
  },
  {
    id: "block",
    label: "Block diagram",
    code: `block-beta
    columns 3
    Client space:3
    UI["Web UI"] API["API"] Worker["Worker"]
    UI --> API
    API --> Worker
`,
  },
  {
    id: "packet",
    label: "Packet diagram",
    code: `packet-beta
0-15: "Source port"
16-31: "Destination port"
32-63: "Sequence number"
64-95: "Acknowledgment number"
`,
  },
  {
    id: "kanban",
    label: "Kanban board",
    code: `kanban
  Todo
    task1[Write spec]
    task2[Design schema]
  In progress
    task3[Build API]
  Done
    task4[Set up repo]
`,
  },
  {
    id: "radar",
    label: "Radar chart",
    code: `radar-beta
  axis Speed, Reliability, Cost, Usability, Support
  curve ProductA{4,3,2,5,4}
  curve ProductB{3,5,4,3,3}
`,
  },
  {
    id: "treemap",
    label: "Treemap",
    code: `treemap-beta
  "Engineering"
    "Frontend": 8
    "Backend": 12
  "Sales"
    "Enterprise": 15
    "SMB": 6
`,
  },
];
