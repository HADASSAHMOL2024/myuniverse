
const canvas = document.getElementById("world");

const modeToggle = document.getElementById("mode-toggle");

const panels = [...document.querySelectorAll(".scene-panel")];

const contents = panels.map(
    panel => panel.querySelector(".scene-content")
);

const stops = [...document.querySelectorAll(".scroll-stop")];

const navButtons = [
    ...document.querySelectorAll(".scene-nav button")
];

const progressFill = document.getElementById("progress-fill");
const progressNumber = document.getElementById("progress-number");
const sceneName = document.getElementById("scene-name");

const names = ["01 — ORIGIN", "02 — IDENTITY", "03 — PROJECTS", "04 — SKILLS", "05 — EXPERIENCE", "06 — EDUCATION", "07 — CERTIFICATION", "08 — THE DEVELOPER’S LAB", "09 — CONTACT"];

const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
).matches;

let quickView = false;

let target = 0;
let current = 0;

let world = null;
let loading = false;

const clamp = (value, min, max) =>
    Math.min(Math.max(value, min), max);

// ==================================================
// SCROLL MAPPING
// ==================================================

function updateTarget() {

    if (quickView) return;

    const y = window.scrollY;

    const positions = stops.map(stop => stop.offsetTop);

    for (let i = 0; i < positions.length - 1; i++) {

        if (y <= positions[i + 1]) {

            const distance = Math.max(
                1,
                positions[i + 1] - positions[i]
            );

            const fraction = clamp(
                (y - positions[i]) / distance,
                0,
                1
            );

            // Spend one continuous gallery stretch browsing all ten works.
            if(i===2){
                target=2+Math.max(0,(fraction-.82)/.18); galleryTravel=Math.min(1,fraction/.82);
                const featured=[0,3,2]; const next=featured[Math.min(2,Math.floor(fraction/.82*3))];
                if(next!==lastScrollProject){lastScrollProject=next;selectProject(next);}
            }else{target=i+fraction; if(i!==1)lastScrollProject=-1;}

            return;
        }
    }

    target = stops.length - 1;
}

window.addEventListener("scroll", updateTarget, {
    passive: true
});

window.addEventListener("resize", updateTarget);

// ==================================================
// CONTENT VISIBILITY
// ==================================================

let previousScene = -1;
let lastScrollProject = -1;
let projectIndex=0; let galleryTravel=0;
const projectSlides=[...document.querySelectorAll('.project-slide')];
function selectProject(i){projectIndex=(i+projectSlides.length)%projectSlides.length;projectSlides.forEach((s,j)=>s.hidden=j!==projectIndex);document.getElementById('project-counter').textContent=`${projectIndex+1} / ${projectSlides.length}`;document.getElementById('project-picker').value=String(projectIndex);document.getElementById('projects').classList.toggle('gallery-flip',projectIndex===3);world?.project(projectIndex);}
document.getElementById('project-prev').onclick=()=>selectProject(projectIndex-1);
document.getElementById('project-next').onclick=()=>selectProject(projectIndex+1);
document.getElementById('project-picker').onchange=e=>selectProject(+e.target.value);
selectProject(0);


function updatePanels(position) {

    const active = clamp(
        Math.round(position),
        0,
        panels.length - 1
    );

    panels.forEach((panel, i) => {

        const distance = Math.abs(position - i);

        const opacity = clamp(
            1 - distance / 0.64,
            0,
            1
        );

        panel.style.opacity = opacity;

        panel.classList.toggle(
            "is-visible",
            opacity > 0.01
        );

        panel.classList.toggle(
            "is-active",
            i === active && opacity > 0.7
        );

        const available =
            i === active && opacity > 0.7;

        panel.inert = !available;

        panel.setAttribute(
            "aria-hidden",
            String(!available)
        );

        contents[i].style.transform =
            `translateY(${(1 - opacity) * 10}px)`;
    });

    const percent = Math.round(
        position / (panels.length - 1) * 100
    );

    progressFill.style.width = `${percent}%`;

    progressNumber.textContent =
        String(percent).padStart(2, "0") + "%";

    if (active !== previousScene) {

        sceneName.textContent = names[active];
        document.getElementById("destination").value = String(active);

        navButtons.forEach((button, i) => {

            button.classList.toggle(
                "active",
                active === i
            );

            if (active === i) {
                button.setAttribute(
                    "aria-current",
                    "step"
                );
            } else {
                button.removeAttribute("aria-current");
            }
        });

        previousScene = active;
    }
}

// ==================================================
// QUICK VIEW
// ==================================================

async function setMode() {

    document.body.classList.toggle(
        "quick-view",
        quickView
    );

    modeToggle.textContent = quickView
        ? "Experience Mode"
        : "Quick View";

    modeToggle.setAttribute(
        "aria-pressed",
        String(quickView)
    );

    if (quickView) {

        world?.stop();

        panels.forEach(panel => {

            panel.inert = false;

            panel.removeAttribute("aria-hidden");

            panel.style.opacity = "1";
        });

        return;
    }

    updateTarget();

    previousScene = -1;
    current = target;

    updatePanels(current);

    if (!world && !loading) {

        loading = true;

        try {

            world = await createWorld();

        } catch (error) {

            console.warn(
                "3D experience unavailable:",
                error
            );

            quickView = true;

            setMode();

            modeToggle.textContent = "Quick View Active";

            modeToggle.disabled = true;

        } finally {

            loading = false;
        }
    }

    if (!quickView) {
        world?.start();
    }
}

modeToggle.addEventListener("click", () => {

    quickView = !quickView;

    window.scrollTo(0, 0);

    target = 0;
    current = 0;

    setMode();
});

function goToScene(index) {

    if (quickView) {

        panels[index].scrollIntoView({
            behavior: reducedMotion ? "auto" : "smooth"
        });

        return;
    }

    window.scrollTo({
        top: stops[index].offsetTop,
        behavior: reducedMotion ? "auto" : "smooth"
    });
}

document.querySelectorAll("[data-step]").forEach(button => {

    button.addEventListener("click", () => {

        goToScene(Number(button.dataset.step));
    });
});

document.getElementById("destination").addEventListener("change", e => goToScene(Number(e.target.value)));

document.querySelector(".brand").addEventListener(
    "click",
    event => {

        event.preventDefault();

        goToScene(0);
    }
);

// ==================================================
// BUILD THE CINEMATIC WORLD
// ==================================================

async function createWorld(){
 const T=await import('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js');
 const scene=new T.Scene();scene.background=new T.Color(0x171921);scene.fog=new T.FogExp2(0x171921,.024);
 const camera=new T.PerspectiveCamera(48,innerWidth/innerHeight,.1,180);const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'low-power'});renderer.setPixelRatio(
    Math.min(
        devicePixelRatio,
        window.innerWidth <= 768 ? 1 : 1.4
    )
);renderer.setSize(innerWidth,innerHeight);renderer.outputColorSpace=T.SRGBColorSpace;
 const gold=0xe5d6b5;const basic=(c=gold)=>new T.MeshBasicMaterial({color:c});const stone=new T.MeshStandardMaterial({color:0x353942,roughness:.75});scene.add(new T.HemisphereLight(0xdce3ed,0x303039,2));const sun=new T.DirectionalLight(0xffe8c7,2);sun.position.set(-15,20,10);scene.add(sun);
 const ground=new T.Mesh(new T.PlaneGeometry(180,370),new T.MeshStandardMaterial({color:0x373941,roughness:.8}));ground.rotation.x=-Math.PI/2;ground.position.set(0,-.04,-142);scene.add(ground);
 const palettes=[0x10151e,0x151923,0x16131b,0x0d1a24,0x211a16,0x171b25,0x201d25,0x101c1e,0x080f1b].map(c=>new T.Color(c));
 const groundColors=[0x242936,0x292832,0x26212a,0x1b2c36,0x302921,0x282e3a,0x302a32,0x233431,0x111e2c].map(c=>new T.Color(c));
 const farMountains=new T.InstancedMesh(new T.ConeGeometry(1,1,5),new T.MeshStandardMaterial({color:0x242b38,roughness:1}),64);const md=new T.Object3D();for(let i=0;i<64;i++){md.position.set((i%2?1:-1)*(32+Math.random()*30),2,-i*5);md.scale.set(8+Math.random()*12,7+Math.random()*20,8+Math.random()*12);md.rotation.y=Math.random()*6;md.updateMatrix();farMountains.setMatrixAt(i,md.matrix);}scene.add(farMountains);

 const cv=document.createElement('canvas');cv.width=cv.height=128;const ctx=cv.getContext('2d');const grad=ctx.createRadialGradient(64,64,0,64,64,64);grad.addColorStop(0,'rgba(255,255,255,.9)');grad.addColorStop(.3,'rgba(255,255,255,.25)');grad.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=grad;ctx.fillRect(0,0,128,128);const glowMap=new T.CanvasTexture(cv);
 function mesh(g,m,x,y,z,parent=scene){const o=new T.Mesh(g,m);o.position.set(x,y,z);parent.add(o);return o;}
 function glow(x,y,z,w,h,opacity=.35,parent=scene){const o=new T.Sprite(new T.SpriteMaterial({map:glowMap,color:gold,transparent:true,opacity,depthWrite:false,blending:T.AdditiveBlending}));o.position.set(x,y,z);o.scale.set(w,h,1);parent.add(o);return o;}
 function ring(r,t,x,y,z,parent=scene){return mesh(new T.TorusGeometry(r,t,8,96),basic(),x,y,z,parent);}
 function groundLight(x,z,w=12){const o=mesh(new T.PlaneGeometry(w,w*1.4),new T.MeshBasicMaterial({map:glowMap,color:gold,transparent:true,opacity:.42,depthWrite:false,blending:T.AdditiveBlending}),x,.02,z);o.rotation.x=-Math.PI/2;}
 const depth=i=>-12-i*34;const mist=[];for(let i=0;i<44;i++){const z=12-i*7;const o=glow(Math.sin(i*2)*13,.8,z,35,4,.30);mist.push(o);}
 const rocks=new T.InstancedMesh(new T.DodecahedronGeometry(1,0),stone,280);const dummy=new T.Object3D();for(let i=0;i<280;i++){const z=20-Math.random()*320;const x=(Math.random()<.5?-1:1)*(13+Math.random()*35);dummy.position.set(x,.1,z);dummy.scale.setScalar(.4+Math.random()*2.3);dummy.scale.y*=.6;dummy.rotation.set(Math.random(),Math.random()*6,Math.random());dummy.updateMatrix();rocks.setMatrixAt(i,dummy.matrix);}scene.add(rocks);
 // 1: particle title in an open landscape, not a corridor.
 const titleCanvas=document.createElement('canvas');titleCanvas.width=900;titleCanvas.height=200;const tc=titleCanvas.getContext('2d');tc.font='bold 120px Michroma, sans-serif';tc.textAlign='center';tc.fillStyle='white';tc.fillText('PORTFOLIO',450,145,850);const pix=tc.getImageData(0,0,900,200).data;let points=[];for(let y=0;y<200;y+=4)for(let x=0;x<900;x+=4)if(pix[(y*900+x)*4+3]>100)points.push((x-450)/45,(100-y)/45,0);const pg=new T.BufferGeometry();pg.setAttribute('position',new T.Float32BufferAttribute(points,3));const title=new T.Points(pg,new T.PointsMaterial({color:0xffedcb,size:.105,transparent:true,opacity:1,depthWrite:false,fog:false}));title.position.set(0,5.9,depth(0));scene.add(title);
 const titleTarget=Float32Array.from(points), titleScatter=Float32Array.from(points,(v,i)=>v+(Math.random()-.5)*(i%3===2?16:24));
 const titlePositions=pg.attributes.position;titlePositions.setUsage(T.DynamicDrawUsage);let titleAge=0;groundLight(0,depth(0),30);
 // 2: orbital sculpture.
 
// 2: Cinematic identity portrait

const orbit = new T.Group();

orbit.position.set(6, 4.4, depth(1) - 1.5);

scene.add(orbit);

// Elegant rings behind the portrait

const halo = ring(3.8, 0.018, 0, 0, 0, orbit);

halo.material.transparent = true;
halo.material.opacity = 0.65;

const outerHalo = ring(
    4.15, 0.009, 0, 0, -0.1, orbit
);

outerHalo.material.transparent = true;
outerHalo.material.opacity = 0.22;

// Soft background illumination

glow(
    0, 0, -0.5,
    11, 11, 0.24,
    orbit
);

const core = new T.Object3D();

orbit.add(core);

groundLight(6, depth(1), 10);

// Portrait material

const portraitMat = new T.MeshBasicMaterial({
    transparent: true,
    opacity: 0,
    depthWrite: false,
    color: 0xffffff,
    fog: false,
    toneMapped: false
});

const portrait = mesh(
    new T.PlaneGeometry(8.6, 8.6),
    portraitMat,
    6,
    4.5,
    depth(1) + 0.6
);

portrait.visible = false;
portrait.renderOrder = 5;

// Load image and soften its lower edge

const portraitImage = new Image();

portraitImage.onload = () => {

    const pc = document.createElement("canvas");

    pc.width = portraitImage.naturalWidth;
    pc.height = portraitImage.naturalHeight;

    const px = pc.getContext("2d");

    px.drawImage(
        portraitImage,
        0, 0,
        pc.width, pc.height
    );

    // Gradual dissolve into the atmosphere

    px.globalCompositeOperation = "destination-in";

    const fade = px.createLinearGradient(
        0, 0, 0, pc.height
    );

    fade.addColorStop(0, "rgba(0,0,0,1)");
    fade.addColorStop(0.65, "rgba(0,0,0,1)");
    fade.addColorStop(0.85, "rgba(0,0,0,0.65)");
    fade.addColorStop(1, "rgba(0,0,0,0)");

    px.fillStyle = fade;

    px.fillRect(
        0, 0,
        pc.width, pc.height
    );

    const texture = new T.CanvasTexture(pc);
    texture.anisotropy = Math.min(
    16,
    renderer.capabilities.getMaxAnisotropy()
);

texture.magFilter = T.LinearFilter;
texture.minFilter = T.LinearMipmapLinearFilter;

    texture.colorSpace = T.SRGBColorSpace;

    portraitMat.map = texture;
    portraitMat.needsUpdate = true;

    portrait.visible = true;
};

portraitImage.src = "assets/portrait.png";

// Floating glass support beneath the hand

const handPlatform = new T.Group();

const glassSurface = new T.Mesh(
    new T.BoxGeometry(1.35, 0.08, 1.1),
    new T.MeshPhysicalMaterial({
        color: 0xb5b9c4,
        metalness: 0.65,
        roughness: 0.18,
        transparent: true,
        opacity: 0.32
    })
);

handPlatform.add(glassSurface);

// Subtle champagne illuminated edge

const glassEdge = new T.LineSegments(
    new T.EdgesGeometry(glassSurface.geometry),
    new T.LineBasicMaterial({
        color: 0xe5d6b5,
        transparent: true,
        opacity: 0.55
    })
);

handPlatform.add(glassEdge);

handPlatform.position.set(
    9.25,
    2.92,
    depth(1) + 0.7
);

handPlatform.visible = false;

scene.add(handPlatform);


 
 // 3: CINEMATIC FLOATING PROJECT GALLERIES

const galleryBanks = [];

const shortTitles = [
    "DAABQ",
    "Anomaly Detection",
    "Gesture Control",
    "MediCare",
    "Promising Stage Craft",
    "FarmShield",
    "Language Translator",
    "Question Paper Generator",
    "Data Analysis",
    "QR Code Generator"
];

const subtitles = [
    "AI Model Compression",
    "Computer Vision",
    "Intelligent Interaction",
    "Healthcare Platform",
    "Web Development",
    "IoT & Agriculture",
    "Natural Language Processing",
    "Academic Automation",
    "Machine Learning",
    "Python Application"
];

function createProjectTexture(i) {

    const c = document.createElement("canvas");

    c.width = 720;
    c.height = 1200;

    const a = c.getContext("2d");

    const bg = a.createLinearGradient(
        0, 0, 720, 1200
    );

    bg.addColorStop(0, "#202632");
    bg.addColorStop(1, "#090c12");

    a.fillStyle = bg;
    a.fillRect(0, 0, 720, 1200);

    a.strokeStyle = "#b8ac95";
    a.lineWidth = 2;
    a.strokeRect(15, 15, 690, 1170);

    a.fillStyle = "#e5d6b5";
    a.font = "24px Space Grotesk";

    a.fillText(
        "PROJECT / " +
        String(i + 1).padStart(2, "0"),
        45, 70
    );

    a.fillStyle = "#10151d";
    a.fillRect(35, 115, 650, 780);

    a.fillStyle = "#f5f3ee";
    a.font = "56px Space Grotesk";

    a.fillText(
        shortTitles[i],
        45, 985, 630
    );

    a.fillStyle = "#c8baa1";
    a.font = "34px Space Grotesk";

    a.fillText(
        subtitles[i],
        45, 1040, 630
    );

    a.font = "20px Space Grotesk";

    a.fillText(
        "SELECTED WORKS",
        45, 1140
    );

    const tex = new T.CanvasTexture(c);

    tex.colorSpace = T.SRGBColorSpace;

    function drawPreview(img) {

        const ratio = Math.min(
            630 / img.width,
            740 / img.height
        );

        const w = img.width * ratio;
        const h = img.height * ratio;

        a.drawImage(
            img,
            360 - w / 2,
            505 - h / 2,
            w,
            h
        );

        tex.needsUpdate = true;
    }

    function loadFallback() {

        if (i === 0) {

            const chart = new Image();

            chart.onload = () =>
                drawPreview(chart);

            chart.src = "assets/daabq.png";

            return;
        }

        const svg =
            projectSlides[i].querySelector("svg");

        if (!svg) return;

        const clone = svg.cloneNode(true);

        clone.setAttribute(
            "xmlns",
            "http://www.w3.org/2000/svg"
        );

        clone.setAttribute(
            "viewBox",
            clone.getAttribute("viewBox") ||
            clone.getAttribute("viewbox") ||
            "0 0 360 250"
        );

        clone.setAttribute("width", "720");
        clone.setAttribute("height", "500");
        clone.setAttribute("color", "#e5d6b5");

        const url = URL.createObjectURL(
            new Blob(
                [
                    new XMLSerializer()
                        .serializeToString(clone)
                ],
                { type: "image/svg+xml" }
            )
        );

        const img = new Image();

        img.onload = () => {
            drawPreview(img);
            URL.revokeObjectURL(url);
        };

        img.onerror = () =>
            URL.revokeObjectURL(url);

        img.src = url;
    }

    loadFallback();

    return tex;
}


// CREATE TWO GALLERIES

for (let bank = 0; bank < 2; bank++) {

    const group = new T.Group();

    group.position.set(
        0, 4.3, depth(2) - bank * 12
    );

    scene.add(group);

    const floatingPanels = [];

    for (let j = 0; j < 5; j++) {

        const i = bank * 5 + j;
        const distance = Math.abs(j - 2);

        const panel = new T.Group();
        panel.userData.projectIndex = i;

        panel.position.set(
            (j - 2) * 3.45,
            -distance * 0.18,
            -distance * 1.15
        );

        panel.rotation.y = (2 - j) * 0.12;

        panel.scale.setScalar(
            1 - distance * 0.055
        );

        group.add(panel);

        // Tall physical screen

        mesh(
            new T.BoxGeometry(3.05, 5.15, 0.14),
            stone,
            0, 0, 0,
            panel
        );

        mesh(
            new T.PlaneGeometry(2.9, 4.95),
            new T.MeshBasicMaterial({
                map: createProjectTexture(i),
                toneMapped: false
            }),
            0, 0, 0.08,
            panel
        );

        // Individual overhead spotlight

        mesh(
            new T.ConeGeometry(
                1.85, 6.5, 32, 1, true
            ),
            new T.MeshBasicMaterial({
                color: 0xffe8bd,
                transparent: true,
                opacity: 0.018,
                depthWrite: false,
                side: T.DoubleSide
            }),
            panel.position.x,
            0.5,
            panel.position.z - 0.5,
            group
        );

        glow(
            panel.position.x,
            3.7,
            panel.position.z,
            2.4, 2.4, 0.55,
            group
        );

        const floorGlow = glow(
            panel.position.x,
            -3.8,
            panel.position.z,
            3.5, 0.7, 0.22,
            group
        );

        floatingPanels.push({
            panel,
            y: panel.position.y,
            phase: j * 0.8
        });
    }

    group.visible = false;

    galleryBanks.push({
        group,
        floatingPanels
    });
}


// Existing project controls remain compatible

function project(i) {
    // Individual details remain available
    // in the existing project archive.
}


// Gallery camera movement

// INDIVIDUAL PROJECT DETAILS POPUP

const projectPopup = document.createElement("dialog");

projectPopup.id = "project-popup";

projectPopup.innerHTML = `
    <div class="popup-header">
        <span>SELECTED PROJECT</span>
        <button id="close-project-popup"
                aria-label="Close project">
            ✕
        </button>
    </div>

    <div id="popup-project-content"></div>
`;

document.body.appendChild(projectPopup);

const popupContent = document.getElementById(
    "popup-project-content"
);

function openProjectDetails(index) {

    const original = projectSlides[index];

    if (!original) return;

    const copy = original.cloneNode(true);

    copy.hidden = false;

    popupContent.replaceChildren(copy);

    projectPopup.showModal();
}

document.getElementById(
    "close-project-popup"
).addEventListener("click", () => {
    projectPopup.close();
});

// Close when clicking outside the popup

projectPopup.addEventListener("click", event => {

    if (event.target === projectPopup) {

        const rect =
            projectPopup.getBoundingClientRect();

        if (
            event.clientX < rect.left ||
            event.clientX > rect.right ||
            event.clientY < rect.top ||
            event.clientY > rect.bottom
        ) {
            projectPopup.close();
        }
    }
});


// THREE.JS PROJECT INTERACTION

const projectRaycaster = new T.Raycaster();

const projectPointer = new T.Vector2();

function findClickedProject(event) {

    if (
        quickView ||
        projectPopup.open ||
        Math.abs(current - 2) > 0.65
    ) {
        return null;
    }

    if (event.target.closest(
        "button, a, select, dialog, input"
    )) {
        return null;
    }

    const rect = canvas.getBoundingClientRect();

    projectPointer.x =
        ((event.clientX - rect.left) /
        rect.width) * 2 - 1;

    projectPointer.y =
        -((event.clientY - rect.top) /
        rect.height) * 2 + 1;

    projectRaycaster.setFromCamera(
        projectPointer,
        camera
    );

    const targets = galleryBanks
        .filter(bank => bank.group.visible)
        .flatMap(bank =>
            bank.floatingPanels.map(
                item => item.panel
            )
        );

    const hits = projectRaycaster.intersectObjects(
        targets,
        true
    );

    for (const hit of hits) {

        let object = hit.object;

        while (object) {

            if (
                object.userData.projectIndex
                !== undefined
            ) {
                return object.userData.projectIndex;
            }

            object = object.parent;
        }
    }

    return null;
}

// Detect clicks on individual project screens

document.addEventListener("click", event => {

    const index = findClickedProject(event);

    if (index !== null) {

        event.preventDefault();

        openProjectDetails(index);
    }
});

// Show pointer cursor over clickable projects

document.addEventListener("pointermove", event => {

    const index = findClickedProject(event);

    document.body.classList.toggle(
        "project-hover",
        index !== null
    );
});

let smoothGalleryTravel = 0;

function updateGallery(dt, time, look) {

    const weight = Math.max(
        0,
        1 - Math.abs(current - 2) / 0.65
    );

    smoothGalleryTravel +=
        (galleryTravel - smoothGalleryTravel) *
        (1 - Math.exp(-dt * 4));

    const t = T.MathUtils.smoothstep(
        smoothGalleryTravel,
        0.38,
        0.62
    );

    const travel = t * 12 * weight;
    camera.position.z -= 5.5 * weight;

    camera.position.z -= travel;

    look.z -= travel;

    look.x = T.MathUtils.lerp(
        look.x, 0, weight
    );

    camera.position.x *= 1 - weight;

    galleryBanks.forEach((bank, index) => {

        const activeBank =
            smoothGalleryTravel < 0.5 ? 0 : 1;

        bank.group.visible =
            weight > 0.35 &&
            index === activeBank;

        bank.group.scale.setScalar(
            Math.min(1, camera.aspect / 1.4)
        );

        bank.floatingPanels.forEach(item => {

            item.panel.position.y =
                item.y +
                Math.sin(time * 0.8 + item.phase)
                * 0.12;

        });
    });

    document.getElementById("projects")
        .dataset.gallery =
        smoothGalleryTravel < 0.5 ? "1" : "2";
}

 // 4: a three-dimensional constellation.
 const constellation=new T.Group();constellation.position.set(5.5,4.5,depth(3));scene.add(constellation);let nodes=[];for(let i=0;i<24;i++){const a=i*2.39996;const y=1-2*(i+.5)/24;const r=Math.sqrt(1-y*y);const v=new T.Vector3(4.8*r*Math.cos(a),4.1*y,4.8*r*Math.sin(a));nodes.push(v); if(i<12){const lc=document.createElement("canvas");lc.width=256;lc.height=64;const lx=lc.getContext("2d");lx.font="24px Space Grotesk";lx.textAlign="center";lx.fillStyle="#fff0d2";lx.fillText(["Python","PyTorch","Django","OpenCV","Laravel","React","AWS","NLP","MySQL","Git","ESP32","NumPy"][i],128,38);const sp=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(lc),depthWrite:false,transparent:true}));sp.position.copy(v);sp.position.y+=.35;sp.scale.set(2.5,.625,1);constellation.add(sp);} mesh(new T.SphereGeometry(.07+(i%4)*.025,10,8),basic(),v.x,v.y,v.z,constellation);glow(v.x,v.y,v.z,.7,.7,.65,constellation);}const lines=[];for(let i=0;i<nodes.length;i++)for(let j=i+1;j<nodes.length;j++)if(nodes[i].distanceTo(nodes[j])<2.6)lines.push(...nodes[i].toArray(),...nodes[j].toArray());const lg=new T.BufferGeometry();lg.setAttribute('position',new T.Float32BufferAttribute(lines,3));constellation.add(new T.LineSegments(lg,new T.LineBasicMaterial({color:gold,transparent:true,opacity:.35})));groundLight(5.5,depth(3));
 // 5: work milestones, paired luminous monoliths.
 for(let i=0;i<2;i++){const x=4+i*4,z=depth(4)-i*2;mesh(new T.BoxGeometry(2.4,5+i*1.3,1.1),stone,x,2.5+i*.65,z);mesh(new T.BoxGeometry(2.42,.08,1.12),basic(),x,5+i*1.3,z);glow(x,5+i*1.3,z,6,4,.45);groundLight(x,z,7);}
 // 6: nested educational gateways.
 for(let i=0;i<3;i++){const z=depth(5)-i*4,x=5;const w=8-i*1.3,h=7-i*.9;mesh(new T.BoxGeometry(.065,h,.1),basic(),x-w/2,h/2,z);mesh(new T.BoxGeometry(.065,h,.1),basic(),x+w/2,h/2,z);mesh(new T.BoxGeometry(w,.065,.1),basic(),x,h,z);groundLight(x,z,w+3);}
 // 7 and 8: distinct credential and publication objects.
 function labelPlane(text,w,h,x,y,z,subtitle){const c=document.createElement('canvas');c.width=800;c.height=560;const a=c.getContext('2d');a.fillStyle='#181e26';a.fillRect(0,0,800,560);a.strokeStyle='#d4c3a3';a.lineWidth=3;a.strokeRect(22,22,756,516);a.textAlign='center';a.fillStyle='#e5d6b5';a.font='24px Space Grotesk';a.fillText(subtitle,400,95);a.font='40px Michroma';a.fillText(text,400,290,700);const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;return mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex}),x,y,z);}
 labelPlane('2024 — 2026',3.5,2.45,5,4.0,depth(5)-.2,'M.TECH / CUSAT');labelPlane('2019 — 2024',3.0,2.1,5,2.1,depth(5)+.3,'B.TECH');
 const credential=labelPlane('PYTHON WITH DJANGO',6,4.2,6,3.7,depth(6),'8-MONTH CERTIFICATION');credential.rotation.y=-.12;glow(6,7,depth(6),6,4,.5);groundLight(6,depth(6));
 const lab=labelPlane('The Developer’s Lab',6.4,4.5,5.8,3.8,depth(7),'EDITION 001 / AI RESEARCH');lab.rotation.y=.18; new T.TextureLoader().load("assets/newsletter.png",t=>{t.colorSpace=T.SRGBColorSpace;lab.material.map.dispose();lab.material.map=t;lab.material.needsUpdate=true;});ring(4.5,.035,5.8,3.8,depth(7)-.5);groundLight(5.8,depth(7));
 // 9: moon and open horizon.
 const mc=document.createElement('canvas');mc.width=1024;mc.height=512;const ma=mc.getContext('2d');ma.fillStyle='#c9c7c1';ma.fillRect(0,0,1024,512);let seed=42;const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};for(let i=0;i<1700;i++){const x=rand()*1024,y=rand()*512,r=3+rand()*42;const g=ma.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`rgba(56,61,70,${rand()*.2})`);g.addColorStop(1,'rgba(56,61,70,0)');ma.fillStyle=g;ma.fillRect(x-r,y-r,r*2,r*2);}const mt=new T.CanvasTexture(mc);mt.colorSpace=T.SRGBColorSpace;
 const moon=mesh(new T.SphereGeometry(8,64,40),new T.MeshBasicMaterial({map:mt,color:0xe9e0ce,fog:false}),8,10,depth(8)-17);
 const water=mesh(new T.PlaneGeometry(150,85),new T.MeshStandardMaterial({color:0x15232f,metalness:.35,roughness:.24}),0,.01,depth(8)-10);water.rotation.x=-Math.PI/2;
 const shimmer=new T.Group();scene.add(shimmer);for(let i=0;i<150;i++){const z=depth(8)-24+i*.24;const w=(.3+i*.042)*(0.5+rand());const strip=mesh(new T.PlaneGeometry(w,.045+rand()*.1),new T.MeshBasicMaterial({color:0xb8b6a9,transparent:true,opacity:.12+rand()*.28,depthWrite:false}),8+(rand()-.5)*3,.035,z,shimmer);strip.rotation.x=-Math.PI/2;}
glow(8,10,depth(8)-17,23,23,.55);groundLight(8,depth(8)-10,30);
 const camPath=new T.CatmullRomCurve3(panels.map((_,i)=>new T.Vector3(i===0?0:-2+Math.sin(i)*1.6,2.8+i*.08,depth(i)+20)));const lookPath=new T.CatmullRomCurve3(panels.map((_,i)=>new T.Vector3(i===0?0:1, i===0?4.8:3.9,depth(i))));
 const clock=new T.Clock();let frameId=null,time=0,exhibitX=5.7;function animate(){frameId=null;if(quickView||document.hidden)return;const dt=Math.min(clock.getDelta(),.05);time+=dt;current+=(target-current)*(reducedMotion?1:1-Math.exp(-dt*4));if(Math.abs(target-current)<.001)current=target;const p=clamp(current/(panels.length-1),0,1);camera.position.copy(camPath.getPoint(p));const look=lookPath.getPoint(p);updateGallery(dt, time, look);// MOBILE CAMERA ADJUSTMENTS

if (window.innerWidth <= 768) {

    const identityWeight = Math.max(
        0,
        1 - Math.abs(current - 1) / 0.65
    );

    camera.position.x = T.MathUtils.lerp(
        camera.position.x,
        6,
        identityWeight
    );

    look.x = T.MathUtils.lerp(
        look.x,
        6,
        identityWeight
    );

    look.y += 2.5 * identityWeight;

    camera.position.z += 4 * identityWeight;
}camera.lookAt(look);
 const lo=Math.floor(current),hi=Math.min(lo+1,palettes.length-1),f=current-lo;scene.background.copy(palettes[lo]).lerp(palettes[hi],f);scene.fog.color.copy(scene.background);scene.fog.density=.012+.016*Math.sin(current*.9)**2; ground.visible=current<7.7; farMountains.visible=current<7.7; rocks.visible=current<7.7;ground.material.color.copy(groundColors[lo]).lerp(groundColors[hi],f);
 titleAge+=dt;const blend=reducedMotion?1:1-Math.pow(1-Math.min(titleAge/1.6,1),3);if(titleAge<3.1){for(let k=0;k<titleTarget.length;k++)titlePositions.array[k]=titleScatter[k]+(titleTarget[k]-titleScatter[k])*blend;titlePositions.needsUpdate=true;}title.visible=current<.8;document.body.classList.toggle('world-ready',titleAge>1.5);
 if(!reducedMotion){shimmer.children.forEach((o,i)=>{o.material.opacity=.12+.17*(.5+.5*Math.sin(time*1.6+i*.9));o.position.x+=Math.sin(time+i)*.001;});orbit.rotation.y = 0;
orbit.rotation.z = Math.sin(time * 0.15) * 0.04;core.rotation.x=time*.12;constellation.rotation.y=time*.035;mist.forEach((m,i)=>m.position.x=Math.sin(i*2+time*.12)*13);}// Cinematic portrait reveal
const portraitFade = Math.max(
    0,
    1 - Math.abs(current - 1) / 0.65
);

portraitMat.opacity = portraitFade;
portrait.scale.setScalar(0.92 + portraitFade * 0.08);

orbit.visible = portraitFade > 0.01;
// Reveal the platform together with the portrait

handPlatform.visible = portraitFade > 0.01;

glassSurface.material.opacity = portraitFade * 0.32;

glassEdge.material.opacity = portraitFade * 0.45;
updatePanels(current);
renderer.render(scene,camera);frameId=requestAnimationFrame(animate);}
 function stop(){if(frameId!==null)cancelAnimationFrame(frameId);frameId=null;}function start(){stop();clock.getDelta();animate();}document.addEventListener('visibilitychange',()=>document.hidden?stop():start());window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();stop();quickView=true;setMode();modeToggle.disabled=true;});return {start,stop,project};
}
const archive=document.getElementById('archive');
const archiveList=document.getElementById('archive-list');
projectSlides.forEach(slide=>{const copy=slide.cloneNode(true);copy.hidden=false;archiveList.append(copy);});
document.getElementById('archive-open').onclick=()=>archive.showModal();
document.getElementById('archive-close').onclick=()=>archive.close();
Promise.all([document.fonts.load('52px Michroma'),document.fonts.load('24px Space Grotesk')]).catch(()=>{}).then(setMode);
