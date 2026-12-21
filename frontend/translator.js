document.addEventListener("DOMContentLoaded", function () {
  const card = document.getElementById("translatorCard");
  const studio = document.getElementById("translatorStudio");
  const hero = document.querySelector(".hero");
  const tools = document.querySelector(".tools");
  const back = document.getElementById("translatorBack");

  const direction = document.getElementById("translatorDirection");
  const input = document.getElementById("translatorInput");
  const generate = document.getElementById("translatorGenerate");
  const output = document.getElementById("translatorOutput");
  const status = document.getElementById("translatorStatus");

  card.addEventListener("click", function () {
    hero.hidden = true;
    tools.hidden = true;
    studio.hidden = false;
    window.scrollTo(0, 0);
  });

  back.addEventListener("click", function () {
    studio.hidden = true;
    hero.hidden = false;
    tools.hidden = false;
    speechSynthesis.cancel();
    window.scrollTo(0, 0);
  });

  generate.addEventListener("click", async function () {
    const text = input.value.trim();

    if (!text) {
      status.textContent = "पहले अपना वाक्य लिखें।";
      input.focus();
      return;
    }

    generate.disabled = true;
    status.textContent = "AI अनुवाद कर रहा है...";
    output.textContent = "कृपया इंतज़ार करें...";

    const message =
      "आप MY AI के पेशेवर अनुवाद विशेषज्ञ हैं। " +
      "दिए गए टेक्स्ट का " + direction.value + " में अनुवाद करें। " +
      "मूल अर्थ, भाव, नाम, तारीख और संख्याएँ बिल्कुल सुरक्षित रखें। " +
      "स्वाभाविक और आसानी से समझ आने वाली भाषा इस्तेमाल करें। " +
      "अपनी तरफ से कोई नई जानकारी, सलाह या व्याख्या न जोड़ें। " +
      "केवल अनुवाद दें। " +
      "मूल टेक्स्ट: " + text;

    try {
      const result = await fetch("http://127.0.0.1:8000/chat", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({message})
      });

      const data = await result.json();

      if (!result.ok || data.error) {
        output.textContent = data.error || "अनुवाद नहीं हो पाया।";
        status.textContent = "अनुवाद में समस्या हुई।";
      } else {
        output.textContent = data.reply || "अनुवाद नहीं मिला।";
        status.textContent = "अनुवाद तैयार है!";
      }
    } catch (error) {
      output.textContent = "MY AI सर्वर से कनेक्शन नहीं हुआ।";
      status.textContent = "सर्वर जाँचें।";
    } finally {
      generate.disabled = false;
    }
  });

  document.getElementById("translatorSpeak").addEventListener("click", function () {
    const text = output.textContent.trim();
    if (!text || text === "अनुवाद यहाँ दिखाई देगा।") {
      status.textContent = "पहले अनुवाद करें।";
      return;
    }

    speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = direction.value === "Hindi" ? "hi-IN" : "en-US";
    utterance.rate = 0.9;
    speechSynthesis.speak(utterance);
    status.textContent = "अनुवाद सुनाया जा रहा है...";
  });

  document.getElementById("translatorStop").addEventListener("click", function () {
    speechSynthesis.cancel();
    status.textContent = "आवाज़ रोक दी गई।";
  });

  document.getElementById("translatorCopy").addEventListener("click", async function () {
    try {
      await navigator.clipboard.writeText(output.textContent);
      status.textContent = "अनुवाद कॉपी हो गया!";
    } catch (error) {
      status.textContent = "कॉपी नहीं हुआ।";
    }
  });
});
