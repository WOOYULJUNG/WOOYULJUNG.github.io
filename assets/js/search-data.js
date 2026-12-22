// get the ninja-keys element
const ninja = document.querySelector('ninja-keys');

// add the home and posts menu items
ninja.data = [{
    id: "nav-about",
    title: "About",
    section: "Navigation",
    handler: () => {
      window.location.href = "/";
    },
  },{id: "nav-publications",
          title: "Publications",
          description: "",
          section: "Navigation",
          handler: () => {
            window.location.href = "/publications/";
          },
        },{id: "nav-blog",
          title: "Blog",
          description: "",
          section: "Navigation",
          handler: () => {
            window.location.href = "/blog/";
          },
        },{id: "nav-cv",
          title: "CV",
          description: "",
          section: "Navigation",
          handler: () => {
            window.location.href = "/cv/";
          },
        },{id: "books-the-godfather",
          title: 'The Godfather',
          description: "",
          section: "Books",handler: () => {
              window.location.href = "/books/the_godfather/";
            },},{id: "news-started-as-an-undergraduate-research-intern-at-the-neuro-inspired-ai-lab-hanyang-university-advised-by-prof-kijung-yoon",
          title: 'Started as an undergraduate research intern at the Neuro-Inspired AI Lab, Hanyang University,...',
          description: "",
          section: "News",},{id: "news-started-ms-in-ai-at-seoul-national-university-and-joined-bi-lab-advised-by-prof-byoung-tak-zhang",
          title: 'Started MS in AI at Seoul National University and joined BI Lab, advised...',
          description: "",
          section: "News",},{id: "news-paper-accepted-to-the-neurips-workshop-on-symmetry-and-geometry-in-neural-representations-neurreps-2025",
          title: 'Paper accepted to the NeurIPS Workshop on Symmetry and Geometry in Neural Representations...',
          description: "",
          section: "News",},{id: "news-presented-modern-hopfield-networks-with-latent-space-retrieval-at-ksc-2025-best-paper-award-top-1",
          title: 'Presented “Modern Hopfield Networks with Latent-Space Retrieval” at KSC 2025 — Best Paper...',
          description: "",
          section: "News",},{id: "news-paper-accepted-to-the-aaai-workshop-on-neuroai-2026",
          title: 'Paper accepted to the AAAI Workshop on NeuroAI 2026.',
          description: "",
          section: "News",},{id: "news-started-visiting-research-at-the-university-of-toronto",
          title: 'Started visiting research at the University of Toronto.',
          description: "",
          section: "News",},{id: "news-paper-accepted-to-the-iclr-workshop-on-new-frontiers-in-associative-memories-nfam-2026",
          title: 'Paper accepted to the ICLR Workshop on New Frontiers in Associative Memories (NFAM)...',
          description: "",
          section: "News",},{id: "news-paper-accepted-to-the-rss-workshop-on-neuromorphic-robotic-systems-neurosys-2026",
          title: 'Paper accepted to the RSS Workshop on Neuromorphic Robotic Systems (NeuRoSys) 2026.',
          description: "",
          section: "News",},{id: "news-paper-accepted-to-the-neurips-workshop-on-symmetry-and-geometry-in-neural-representations-neurreps-2026-extended-abstract-track",
          title: 'Paper accepted to the NeurIPS Workshop on Symmetry and Geometry in Neural Representations...',
          description: "",
          section: "News",},{id: "news-paper-accepted-to-the-corl-workshop-on-modeling-uncertainty-in-robotic-world-models-uncertainwm-2026",
          title: 'Paper accepted to the CoRL Workshop on Modeling Uncertainty in Robotic World Models...',
          description: "",
          section: "News",},{id: "news-presented-equilibrium-point-control-for-visuomotor-imitation-learning-at-ksc-2026-best-paper-award-1st-place-ai-theory-track-for-the-second-year-in-a-row",
          title: 'Presented “Equilibrium-Point Control for Visuomotor Imitation Learning” at KSC 2026 — Best Paper...',
          description: "",
          section: "News",},{id: "projects-project-1",
          title: 'project 1',
          description: "with background image",
          section: "Projects",handler: () => {
              window.location.href = "/projects/1_project/";
            },},{id: "projects-project-2",
          title: 'project 2',
          description: "a project with a background image and giscus comments",
          section: "Projects",handler: () => {
              window.location.href = "/projects/2_project/";
            },},{id: "projects-project-3-with-very-long-name",
          title: 'project 3 with very long name',
          description: "a project that redirects to another website",
          section: "Projects",handler: () => {
              window.location.href = "/projects/3_project/";
            },},{id: "projects-project-4",
          title: 'project 4',
          description: "another without an image",
          section: "Projects",handler: () => {
              window.location.href = "/projects/4_project/";
            },},{id: "projects-project-5",
          title: 'project 5',
          description: "a project with a background image",
          section: "Projects",handler: () => {
              window.location.href = "/projects/5_project/";
            },},{id: "projects-project-6",
          title: 'project 6',
          description: "a project with no image",
          section: "Projects",handler: () => {
              window.location.href = "/projects/6_project/";
            },},{id: "projects-project-7",
          title: 'project 7',
          description: "with background image",
          section: "Projects",handler: () => {
              window.location.href = "/projects/7_project/";
            },},{id: "projects-project-8",
          title: 'project 8',
          description: "an other project with a background image and giscus comments",
          section: "Projects",handler: () => {
              window.location.href = "/projects/8_project/";
            },},{id: "projects-project-9",
          title: 'project 9',
          description: "another project with an image 🎉",
          section: "Projects",handler: () => {
              window.location.href = "/projects/9_project/";
            },},{id: "teachings-data-science-fundamentals",
          title: 'Data Science Fundamentals',
          description: "This course covers the foundational aspects of data science, including data collection, cleaning, analysis, and visualization. Students will learn practical skills for working with real-world datasets.",
          section: "Teachings",handler: () => {
              window.location.href = "/teachings/data-science-fundamentals/";
            },},{id: "teachings-introduction-to-machine-learning",
          title: 'Introduction to Machine Learning',
          description: "This course provides an introduction to machine learning concepts, algorithms, and applications. Students will learn about supervised and unsupervised learning, model evaluation, and practical implementations.",
          section: "Teachings",handler: () => {
              window.location.href = "/teachings/introduction-to-machine-learning/";
            },},{
      id: 'light-theme',
      title: 'Change theme to light',
      description: 'Change the theme of the site to Light',
      section: 'Theme',
      handler: () => {
        setThemeSetting("light");
      },
    },
    {
      id: 'dark-theme',
      title: 'Change theme to dark',
      description: 'Change the theme of the site to Dark',
      section: 'Theme',
      handler: () => {
        setThemeSetting("dark");
      },
    },
    {
      id: 'system-theme',
      title: 'Use system default theme',
      description: 'Change the theme of the site to System Default',
      section: 'Theme',
      handler: () => {
        setThemeSetting("system");
      },
    },];
