(() => {
    const solarShip = document.querySelector(".solar-system-ship");
    const projectDialog = document.querySelector("#solar-project-dialog");
    const dialogCloseButton = document.querySelector(".solar-project-panel__close");
    const projectTitle = document.querySelector("#solar-project-title");
    const projectDescription = document.querySelector("#solar-project-description");
    const projectImage = document.querySelector("#solar-project-image");
    const projectImageError = document.querySelector(".solar-project-gallery__error");
    const previousProjectButton = document.querySelector(".solar-project-dialog__project-nav--previous");
    const nextProjectButton = document.querySelector(".solar-project-dialog__project-nav--next");
    const previousImageButton = document.querySelector(".solar-project-gallery__nav--previous");
    const nextImageButton = document.querySelector(".solar-project-gallery__nav--next");
    const projects = [
        {
            title: "Project #1: Logic Gates",
            templateId: "solar-project-1",
            images: [
                "static/images/projects/Project 1/AND gate.png",
                "static/images/projects/Project 1/OR gate.png",
                "static/images/projects/Project 1/NOT gate.png",
            ],
        },
        {
            title: "Project #2: Hour of Code",
            templateId: "solar-project-2",
            images: [
                "static/images/projects/Project 2/Screenshot 2026-12-12 213254.png",
                "static/images/projects/Project 2/Screenshot 2026-12-12 213416.png",
                "static/images/projects/Project 2/Screenshot 2026-12-12 213520.png",
            ],
        },
        {
            title: "Project #3: Robotics",
            templateId: "solar-project-3",
            images: [
                "static/images/projects/Project 3/Screenshot 2026-12-12 213625.png",
                "static/images/projects/Project 3/Screenshot 2026-12-12 213637.png",
            ],
        },
    ];

    let activeProjectIndex = 0;
    let activeImageIndex = 0;

    function showProjectImage(index) {
        const project = projects[activeProjectIndex];
        activeImageIndex = (index + project.images.length) % project.images.length;
        projectImageError.hidden = true;
        projectImage.hidden = false;
        projectImage.src = project.images[activeImageIndex];
    }

    function renderProject() {
        const project = projects[activeProjectIndex];
        const template = document.getElementById(project.templateId);
        if (!(template instanceof HTMLTemplateElement)) {
            throw new Error(`Missing project description template: ${project.templateId}`);
        }

        projectTitle.textContent = project.title;
        projectDescription.replaceChildren(template.content.cloneNode(true));
        showProjectImage(0);
    }

    function changeProject(offset) {
        activeProjectIndex = (activeProjectIndex + offset + projects.length) % projects.length;
        renderProject();
    }

    function openProjectDialog() {
        activeProjectIndex = 0;
        renderProject();
        projectDialog.showModal();
    }

    solarShip.addEventListener("click", openProjectDialog);
    dialogCloseButton.addEventListener("click", () => projectDialog.close());
    projectDialog.addEventListener("click", (event) => {
        if (event.target === projectDialog) {
            projectDialog.close();
        }
    });
    previousProjectButton.addEventListener("click", () => changeProject(-1));
    nextProjectButton.addEventListener("click", () => changeProject(1));
    previousImageButton.addEventListener("click", () => showProjectImage(activeImageIndex - 1));
    nextImageButton.addEventListener("click", () => showProjectImage(activeImageIndex + 1));
    projectImage.addEventListener("error", () => {
        projectImage.hidden = true;
        projectImageError.hidden = false;
    });
    projectImage.addEventListener("load", () => {
        projectImage.hidden = false;
        projectImageError.hidden = true;
    });
})();
