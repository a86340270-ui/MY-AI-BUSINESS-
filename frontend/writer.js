
document.addEventListener("DOMContentLoaded", function () {
  const card = document.getElementById("writerCard");
  const studio = document.getElementById("writerStudio");
  const hero = document.querySelector(".hero");
  const tools = document.querySelector(".tools");
  const back = document.getElementById("writerBack");
  const generate = document.getElementById("writerGenerate");
  const prompt = document.getElementById("writerPrompt");
  const type = document.getElementById("writerType");
  const output = document.getElementById("writerOutput");
  const status = document.getElementById("writerStatus");
  const copy = document.getElementById("writerCopy");

  function openWriter() {
    hero.hidden = true;
    tools.hidden = true;
    studio.hidden = false;
    window.scrollTo(0, 0);
  }

  function closeWriter() {
    studio.hidden = true;
    hero.hidden = false;
    tools.hidden = false;
    window.scrollTo(0, 0);
  }

  card.addEventListener("click", openWriter);
  card.addEventListener("keydown", e => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      openWriter();
    }
  });
  back.addEventListener("click", closeWriter);

  generate.addEventListener("click", async function () {
    const idea = prompt.value.trim();
    if (!idea) {
      status.textContent = "पहले अपना विषय लिखिए।";
      prompt.focus();
      return;
    }

    generate.disabled = true;
    status.textContent = "✦ AI आपके लिए लिख रहा है...";
    output.textContent = "कृपया इंतज़ार करें...";

    const message = "आप MY AI Writer हैं, एक पेशेवर लेखन विशेषज्ञ। " +
      "आपका काम केवल उपयोगकर्ता के लिए लिखित सामग्री तैयार करना है, सामान्य सवाल-जवाब या बातचीत नहीं। " +
      "उपयोगकर्ता जिस भाषा में लिखने को कहे, उसी भाषा में लिखें। " +
      "सामग्री साफ, व्यवस्थित, उपयोगी और सीधे इस्तेमाल करने योग्य हो। " +
      "जरूरत के अनुसार शीर्षक, पैराग्राफ और सूची बनाएं। " +
      "अनावश्यक भूमिका, लंबी सलाह और अंत में बेवजह सवाल न जोड़ें। " +
      "लेखन का प्रकार: " + type.value +
      ". उपयोगकर्ता का निर्देश: " + idea +
      ". अब पूरा तैयार लेखन दें।";

    try {
      const result = await fetch("http://127.0.0.1:8000/chat", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({message})
      });
      const data = await result.json();

      if (!result.ok || data.error) {
        output.textContent = data.error || "AI जवाब नहीं दे पाया।";
        status.textContent = "जवाब तैयार नहीं हुआ।";
      } else {
        output.textContent = data.reply || "कोई जवाब नहीं मिला।";
        status.textContent = "✦ आपका लेख तैयार है।";
      }
    } catch (e) {
      output.textContent = "MY AI सर्वर से कनेक्शन नहीं हो पाया।";
      status.textContent = "सर्वर चालू है या नहीं, जाँचें।";
    } finally {
      generate.disabled = false;
    }
  });

  copy.addEventListener("click", async function () {
    const text = output.textContent;
    try {
      await navigator.clipboard.writeText(text);
      status.textContent = "लेख कॉपी हो गया!";
    } catch (e) {
      status.textContent = "कॉपी नहीं हुआ। लेख को दबाकर कॉपी करें।";
    }
  });
});


document.addEventListener("DOMContentLoaded", function () {
  const speakButton = document.getElementById("writerSpeak");
  const stopButton = document.getElementById("writerStop");
  const output = document.getElementById("writerOutput");
  const status = document.getElementById("writerStatus");

  speakButton.addEventListener("click", function () {
    const text = output.textContent.trim();

    if (!text || text === "आपका तैयार किया हुआ लेख यहाँ दिखाई देगा।") {
      status.textContent = "पहले AI से जवाब तैयार करवाइए।";
      return;
    }

    if (!("speechSynthesis" in window)) {
      status.textContent = "इस ब्राउज़र में आवाज़ उपलब्ध नहीं है।";
      return;
    }

    speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "hi-IN";
    utterance.rate = 0.85;
    utterance.pitch = 1.08;

    const voices = speechSynthesis.getVoices();
    const hindi = voices.filter(v => v.lang.toLowerCase().startsWith("hi"));
    const female = hindi.find(v =>
      /female|woman|heera|kalpana|swara|aditi/i.test(v.name)
    );

    if (female) utterance.voice = female;
    else if (hindi.length) utterance.voice = hindi[0];

    utterance.onstart = () => status.textContent = "MY AI आपको जवाब सुना रहा है...";
    utterance.onend = () => status.textContent = "जवाब पूरा हुआ।";
    utterance.onerror = () => status.textContent = "आवाज़ चलाने में समस्या हुई।";

    speechSynthesis.speak(utterance);
  });

  stopButton.addEventListener("click", function () {
    if ("speechSynthesis" in window) speechSynthesis.cancel();
    status.textContent = "आवाज़ रोक दी गई।";
  });
});
