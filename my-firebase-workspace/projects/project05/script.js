import { initializeApp } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-app.js";
import {
    getFirestore,
    collection,
    getDocs,
    addDoc,
    query,
    orderBy
} from "https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js";

const firebaseConfig = {
    apiKey: "YOUR_API_KEY",
    authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
    projectId: "YOUR_PROJECT_ID",
    storageBucket: "YOUR_PROJECT_ID.firebasestorage.app",
    messagingSenderId: "YOUR_SENDER_ID",
    appId: "YOUR_APP_ID"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const defaultGrammars = [
    {
        order: 1,
        name: "1. Present Simple",
        formula: "+: S + V1(s/es) | -: S + don't/doesn't + V1 | ?: Do/Does + S + V1?",
        usage: "Өдөр тутмын зуршил, байнга давтагддаг үйл явдал, байгалийн нийтлэг үнэн болон тогтсон цагийн хуваарийг илэрхийлнэ.",
        keywords: "always, usually, often, sometimes, never, every day",
        diff: "Present Continuous-аас ялгаатай нь яг одоо болж буй үйл биш, харин байнга давтагддаг ерөнхий зуршлыг заадаг.",
        posEn: "She drinks tea every morning.",
        posMn: "Тэр өглөө бүр цай уудаг.",
        negEn: "She does not (doesn't) drink tea every morning.",
        negMn: "Тэр өглөө бүр цай уудаггүй.",
        queEn: "Does she drink tea every morning?",
        queMn: "Тэр өглөө бүр цай уудаг уу?"
    },
    {
        order: 2,
        name: "2. Past Simple",
        formula: "+: S + V2(ed) | -: S + didn't + V1 | ?: Did + S + V1?",
        usage: "Өнгөрсөн цагт тодорхой хугацаанд болоод бүрэн дууссан үйл явдлыг илэрхийлнэ.",
        keywords: "yesterday, last week/year, ago, in 2020",
        diff: "Present Perfect-ээс ялгаатай нь үйл явдал болсон цаг хугацаа нь тодорхой бөгөөд одоо цагт ямар ч хамааралгүй дууссан байдаг.",
        posEn: "I visited my grandparents yesterday.",
        posMn: "Би өчигдөр өвөө эмээ дээрээ очсон.",
        negEn: "I did not (didn't) visit my grandparents yesterday.",
        negMn: "Би өчигдөр өвөө эмээ дээрээ очоогүй.",
        queEn: "Did you visit your grandparents yesterday?",
        queMn: "Чи өчигдөр өвөө эмээ дээрээ очсон уу?"
    },
    {
        order: 3,
        name: "3. Present Continuous",
        formula: "+: S + am/is/are + V-ing | -: S + am/is/are + not + V-ing | ?: Am/Is/Are + S + V-ing?",
        usage: "Яг одоо ярьж байх агшинд өрнөж буй үйл болон ойрын үед түр зуур үргэлжилж буй үйлийг заана.",
        keywords: "now, right now, at the moment, Look!, Listen!",
        diff: "Present Simple нь байнгын зуршлыг заадаг бол энэ цаг нь яг одоо нүдэн дээр болж буй үйлдлийг илэрхийлнэ.",
        posEn: "They are studying English right now.",
        posMn: "Тэд яг одоо англи хэл сурч байна.",
        negEn: "They are not (aren't) studying English right now.",
        negMn: "Тэд яг одоо англи хэл сурахгүй байна.",
        queEn: "Are they studying English right now?",
        queMn: "Тэд яг одоо англи хэл сурч байна уу?"
    },
    {
        order: 4,
        name: "4. Past Continuous",
        formula: "+: S + was/were + V-ing | -: S + wasn't/weren't + V-ing | ?: Was/Were + S + V-ing?",
        usage: "Өнгөрсөн хугацааны тодорхой нэг мөчид үргэлжилж байсан урт үйл явдлыг илэрхийлнэ.",
        keywords: "at 8 PM yesterday, while, when, all day yesterday",
        diff: "Past Simple нь дундуур нь гэнэт орж ирсэн богино үйлийг заадаг бол Past Continuous нь ард нь үргэлжилж байсан дэвсгэр үйлийг заана.",
        posEn: "He was sleeping when I called.",
        posMn: "Намайг залгах үед тэр унтаж байсан.",
        negEn: "He was not (wasn't) sleeping when I called.",
        negMn: "Намайг залгах үед тэр унтаагүй байсан.",
        queEn: "Was he sleeping when I called?",
        queMn: "Намайг залгах үед тэр унтаж байсан уу?"
    },
    {
        order: 5,
        name: "5. Present Perfect",
        formula: "+: S + have/has + V3 | -: S + haven't/hasn't + V3 | ?: Have/Has + S + V3?",
        usage: "Өнгөрсөнд болсон ч үр дүн нь одоо мэдэгдэж байгаа үйл, эсвэл амьдралын туршлагыг (хэзээ болсныг нь дурдахгүйгээр) илэрхийлнэ.",
        keywords: "already, just, yet, ever, never, since, for",
        diff: "Past Simple шиг 'хэзээ' болсон нь чухал биш, харин одоо ямар үр дүн гарсан байгаа нь чухал.",
        posEn: "We have finished the project.",
        posMn: "Бид төслөө дуусгачихсан.",
        negEn: "We have not (haven't) finished the project.",
        negMn: "Бид төслөө дуусгаагүй байна.",
        queEn: "Have we finished the project?",
        queMn: "Бид төслөө дуусгасан уу?"
    },
    {
        order: 6,
        name: "6. Past Perfect",
        formula: "+: S + had + V3 | -: S + hadn't + V3 | ?: Had + S + V3?",
        usage: "Өнгөрсөнд болсон хоёр үйл явдлын аль түрүүлж болсныг нь тодотгож харуулахад хэрэглэнэ.",
        keywords: "before, after, by the time, already",
        diff: "Өнгөрсөн цагийн 'өмнөх өнгөрсөн' үе. Түрүүлж болсон үйл нь Past Perfect (had + V3), дараа нь болсон үйл нь Past Simple (V2) болдог.",
        posEn: "She had left before I arrived.",
        posMn: "Намайг очихоос өмнө тэр аль хэдийн явчихсан байсан.",
        negEn: "She had not (hadn't) left before I arrived.",
        negMn: "Намайг очихоос өмнө тэр яваагүй байсан.",
        queEn: "Had she left before I arrived?",
        queMn: "Намайг очихоос өмнө тэр явчихсан байсан уу?"
    },
    {
        order: 7,
        name: "7. Present Perfect Continuous",
        formula: "+: S + have/has + been + V-ing | -: S + haven't/hasn't + been + V-ing | ?: Have/Has + S + been + V-ing?",
        usage: "Өнгөрсөнд эхлээд одоог хүртэл тасралтгүй үргэлжилсээр байгаа үйл явдлын үргэлжлэх хугацааг онцолно.",
        keywords: "for 2 hours, since 2022, all morning, how long",
        diff: "Present Perfect нь үр дүнг онцолдог бол энэ цаг нь хэр удаан үргэлжилж байгаа хугацааг онцолно.",
        posEn: "I have been learning English for two years.",
        posMn: "Би хоёр жилийн турш англи хэл сурч байна.",
        negEn: "I have not (haven't) been learning English for two years.",
        negMn: "Би хоёр жилийн турш англи хэл сураагүй байна.",
        queEn: "Have you been learning English for two years?",
        queMn: "Чи хоёр жилийн турш англи хэл сурч байна уу?"
    },
    {
        order: 8,
        name: "8. Used to",
        formula: "+: S + used to + V1 | -: S + didn't use to + V1 | ?: Did + S + use to + V1?",
        usage: "Урьд нь байнга хийдэг байсан зуршил эсвэл байсан төлөв байдал нь одоо өөрчлөгдөж больсныг илэрхийлнэ.",
        keywords: "when I was a child, in the past, years ago",
        diff: "Past Simple нь нэг удаа болсон үйлийг ч зааж чаддаг бол 'Used to' нь урьд нь зуршил байсан ч одоо хийхээ больсон зүйлийг заана.",
        posEn: "He used to play guitar when he was young.",
        posMn: "Тэр залуудаа гитар тоглодог байсан.",
        negEn: "He did not (didn't) use to play guitar.",
        negMn: "Тэр урьд нь гитар тоглодоггүй байсан.",
        queEn: "Did he use to play guitar?",
        queMn: "Тэр урьд нь гитар тоглодог байсан уу?"
    },
    {
        order: 9,
        name: "9. Future (Will)",
        formula: "+: S + will + V1 | -: S + will not (won't) + V1 | ?: Will + S + V1?",
        usage: "Ирээдүйд болох үйл явдал, яг ярьж байх мөчид гэнэт гаргасан шийдвэр, амлалт болон таамаглалыг илэрхийлнэ.",
        keywords: "tomorrow, next week/year, I think, probably, soon",
        diff: "Future Continuous-аас ялгаатай нь ирээдүйд болох ерөнхий үйл эсвэл тухайн агшинд гаргасан шийдвэрийг заана.",
        posEn: "They will travel to Seoul next month.",
        posMn: "Тэд ирэх сард Сөүл рүү аялна.",
        negEn: "They will not (won't) travel to Seoul next month.",
        negMn: "Тэд ирэх сард Сөүл рүү аялахгүй.",
        queEn: "Will they travel to Seoul next month?",
        queMn: "Тэд ирэх сард Сөүл рүү аялах уу?"
    },
    {
        order: 10,
        name: "10. Future Continuous",
        formula: "+: S + will be + V-ing | -: S + won't be + V-ing | ?: Will + S + be + V-ing?",
        usage: "Ирээдүйн тодорхой нэг цаг мөчид яг өрнөж, үргэлжилж байх үйл явдлыг илэрхийлнэ.",
        keywords: "at this time tomorrow, at 10 AM tomorrow",
        diff: "Энгийн Future (will) нь ирээдүйд хийнэ гэдгийг заадаг бол энэ цаг нь ирээдүйн тодорхой цагт яг дунд нь хийж байхыг заана.",
        posEn: "I will be working at 10 AM tomorrow.",
        posMn: "Би маргааш өглөөний 10 цагт яг ажиллаж байх болно.",
        negEn: "I will not (won't) be working at 10 AM tomorrow.",
        negMn: "Би маргааш өглөөний 10 цагт ажиллахгүй байх болно.",
        queEn: "Will you be working at 10 AM tomorrow?",
        queMn: "Чи маргааш өглөөний 10 цагт ажиллаж байх уу?"
    }
];

const defaultVerbs = [
    { order: 1, type: "Дүрмийн бус", v1: "be (am/is/are)", v2: "was / were", v3: "been", mn: "байх" },
    { order: 2, type: "Дүрмийн бус", v1: "go", v2: "went", v3: "gone", mn: "явах" },
    { order: 3, type: "Дүрмийн бус", v1: "do", v2: "did", v3: "done", mn: "хийх" },
    { order: 4, type: "Дүрмийн бус", v1: "have", v2: "had", v3: "had", mn: "байх, эзэмших" },
    { order: 5, type: "Дүрмийн бус", v1: "eat", v2: "ate", v3: "eaten", mn: "идэх" },
    { order: 6, type: "Дүрмийн бус", v1: "drink", v2: "drank", v3: "drunk", mn: "уух" },
    { order: 7, type: "Дүрмийн бус", v1: "see", v2: "saw", v3: "seen", mn: "харах" },
    { order: 8, type: "Дүрмийн бус", v1: "come", v2: "came", v3: "come", mn: "ирэх" },
    { order: 9, type: "Дүрмийн бус", v1: "write", v2: "wrote", v3: "written", mn: "бичих" },
    { order: 10, type: "Дүрмийн бус", v1: "speak", v2: "spoke", v3: "spoken", mn: "ярих" },
    { order: 11, type: "Дүрмийн бус", v1: "take", v2: "took", v3: "taken", mn: "авах" },
    { order: 12, type: "Дүрмийн бус", v1: "buy", v2: "bought", v3: "bought", mn: "худалдаж авах" },
    { order: 13, type: "Дүрмийн бус", v1: "sleep", v2: "slept", v3: "slept", mn: "унтах" },
    { order: 14, type: "Дүрмийн бус", v1: "leave", v2: "left", v3: "left", mn: "орхих, явах" },
    { order: 15, type: "Дүрмийн", v1: "work", v2: "worked", v3: "worked", mn: "ажиллах" },
    { order: 16, type: "Дүрмийн", v1: "play", v2: "played", v3: "played", mn: "тоглох" },
    { order: 17, type: "Дүрмийн", v1: "study", v2: "studied", v3: "studied", mn: "суралцах" },
    { order: 18, type: "Дүрмийн", v1: "visit", v2: "visited", v3: "visited", mn: "зочлох, очих" },
    { order: 19, type: "Дүрмийн", v1: "finish", v2: "finished", v3: "finished", mn: "дуусгах" },
    { order: 20, type: "Дүрмийн", v1: "travel", v2: "traveled", v3: "traveled", mn: "аялах" }
];

const btnContainer = document.getElementById("grammar-buttons");
const titleEl = document.getElementById("grammar-title");
const formulaEl = document.getElementById("grammar-formula");
const infoContainer = document.getElementById("grammar-info");
const examplesContainer = document.getElementById("examples-container");
const verbTableBody = document.getElementById("verb-table-body");
const verbSearchInput = document.getElementById("verb-search");

let allVerbs = [];

window.switchTab = function(sectionId, btnElement) {
    document.getElementById("grammar-section").classList.add("hidden");
    document.getElementById("verb-section").classList.add("hidden");
    document.getElementById(sectionId).classList.remove("hidden");

    document.querySelectorAll(".tab-btn").forEach(btn => btn.classList.remove("active"));
    btnElement.classList.add("active");
};

function renderGrammarButtons(grammars) {
    btnContainer.innerHTML = "";
    grammars.forEach((item) => {
        const btn = document.createElement("button");
        btn.classList.add("grammar-btn");
        btn.textContent = item.name;

        btn.addEventListener("click", () => {
            document.querySelectorAll(".grammar-btn").forEach(b => b.classList.remove("active"));
            btn.classList.add("active");

            titleEl.textContent = item.name;
            formulaEl.textContent = item.formula;

            document.getElementById("grammar-usage").textContent = item.usage;
            document.getElementById("grammar-keywords").textContent = item.keywords;
            document.getElementById("grammar-diff").textContent = item.diff;

            document.getElementById("ex-pos-en").textContent = item.posEn;
            document.getElementById("ex-pos-mn").textContent = item.posMn;

            document.getElementById("ex-neg-en").textContent = item.negEn;
            document.getElementById("ex-neg-mn").textContent = item.negMn;

            document.getElementById("ex-que-en").textContent = item.queEn;
            document.getElementById("ex-que-mn").textContent = item.queMn;

            infoContainer.classList.remove("hidden");
            examplesContainer.classList.remove("hidden");
        });

        btnContainer.appendChild(btn);
    });

    if (btnContainer.firstChild) {
        btnContainer.firstChild.click();
    }
}

function renderVerbs(list) {
    verbTableBody.innerHTML = "";
    list.forEach(v => {
        const badgeClass = v.type === "Дүрмийн бус" ? "irregular" : "regular";
        const row = `
            <tr>
                <td><span class="verb-type ${badgeClass}">${v.type}</span></td>
                <td><strong>${v.v1}</strong></td>
                <td>${v.v2}</td>
                <td>${v.v3}</td>
                <td>${v.mn}</td>
            </tr>
        `;
        verbTableBody.innerHTML += row;
    });
}

verbSearchInput.addEventListener("input", (e) => {
    const keyword = e.target.value.toLowerCase();
    const filtered = allVerbs.filter(v =>
        v.v1.toLowerCase().includes(keyword) ||
        v.v2.toLowerCase().includes(keyword) ||
        v.v3.toLowerCase().includes(keyword) ||
        v.mn.toLowerCase().includes(keyword)
    );
    renderVerbs(filtered);
});

async function loadFromFirebase() {
    if (firebaseConfig.apiKey === "YOUR_API_KEY") {
        allVerbs = defaultVerbs;
        renderGrammarButtons(defaultGrammars);
        renderVerbs(allVerbs);
        return;
    }

    try {
        const grammarsCol = collection(db, "grammars");
        const verbsCol = collection(db, "verbs");

        let grammarSnap = await getDocs(query(grammarsCol, orderBy("order")));
        let verbSnap = await getDocs(query(verbsCol, orderBy("order")));

        if (grammarSnap.empty) {
            for (const g of defaultGrammars) {
                await addDoc(grammarsCol, g);
            }
            grammarSnap = await getDocs(query(grammarsCol, orderBy("order")));
        }

        if (verbSnap.empty) {
            for (const v of defaultVerbs) {
                await addDoc(verbsCol, v);
            }
            verbSnap = await getDocs(query(verbsCol, orderBy("order")));
        }

        const grammars = grammarSnap.docs.map(doc => doc.data());
        allVerbs = verbSnap.docs.map(doc => doc.data());

        renderGrammarButtons(grammars);
        renderVerbs(allVerbs);
    } catch (error) {
        console.error("Firebase error:", error);
        allVerbs = defaultVerbs;
        renderGrammarButtons(defaultGrammars);
        renderVerbs(allVerbs);
    }
}

loadFromFirebase();