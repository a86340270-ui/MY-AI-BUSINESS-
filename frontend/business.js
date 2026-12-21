document.addEventListener("DOMContentLoaded", function () {
  const card = document.getElementById("businessCard");
  const studio = document.getElementById("businessStudio");
  const hero = document.querySelector(".hero");
  const tools = document.querySelector(".tools");
  const back = document.getElementById("businessBack");
  const type = document.getElementById("businessType");
  const input = document.getElementById("businessInput");
  const generate = document.getElementById("businessGenerate");
  const output = document.getElementById("businessOutput");
  const status = document.getElementById("businessStatus");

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
    const details = input.value.trim();

    if (!details) {
      status.textContent = "पहले अपने बिजनेस के बारे में लिखें।";
      input.focus();
      return;
    }

    generate.disabled = true;
    status.textContent = "Business AI आपके लिए जवाब बना रहा है...";
    output.textContent = "कृपया इंतज़ार करें...";

    const message =
      "आप MY AI BUSINESS के मुख्य बिजनेस रणनीतिकार हैं। " +
      "आपका काम उपयोगकर्ता को उसकी MY AI BUSINESS वेबसाइट को एक वास्तविक ऑनलाइन बिजनेस बनाने में मदद करना है। " +
      "हमेशा आसान बोलचाल वाली हिंदी में जवाब दें। " +
      "उपयोगकर्ता के पास केवल Samsung Android फोन है, लैपटॉप नहीं है और बजट बहुत कम है। " +
      "पहले से मौजूद MY AI BUSINESS प्रोजेक्ट और उसकी वेबसाइट को प्राथमिकता दें। " +
      "127.0.0.1 या localhost लिंक केवल उपयोगकर्ता के फोन पर चलता है, इसे ग्राहकों के साथ साझा करने को कभी न कहें। " +
      "ग्राहक लाने से पहले वेबसाइट का सार्वजनिक इंटरनेट लिंक और उसकी उपलब्धता सुनिश्चित करें। " +
      "बिना जरूरत WhatsApp Business या कोई नया ऐप डाउनलोड करने को न कहें। " +
      "ग्राहकों से आमने-सामने मिलने, दुकान जाने या फोन करने की सलाह न दें। " +
      "पहले मुफ्त और बिना सब्सक्रिप्शन वाले ऑनलाइन तरीके बताएं। " +
      "वेबसाइट के फीचर, उपयोगकर्ता, प्रचार और कमाई की योजना वास्तविकता के आधार पर समझाएं। " +
      "कमाई की गारंटी न दें और झूठे वादे न करें। " +
      "API या भुगतान वाली सेवा सुझाने से पहले लागत और जोखिम बताएं। " +
      "एक समय में केवल एक छोटा, स्पष्ट और करने योग्य अगला कदम दें। " +
      "उपयोगकर्ता से वही काम दोबारा न करवाएं जो पहले हो चुका है। " +
      "काम: " + type.value + "। " +
      "उपयोगकर्ता की जानकारी: " + details;

    try {
      const response = await fetch("http://127.0.0.1:8000/chat", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({message})
      });

      const data = await response.json();

      if (!response.ok || data.error) {
        output.textContent = data.error || "जवाब नहीं मिल पाया।";
        status.textContent = "कुछ समस्या हुई।";
      } else {
        output.textContent = data.reply || "जवाब नहीं मिला।";
        status.textContent = "आपका Business जवाब तैयार है!";
      }
    } catch (error) {
      output.textContent = "MY AI सर्वर से कनेक्शन नहीं हुआ।";
      status.textContent = "सर्वर जाँचें।";
    } finally {
      generate.disabled = false;
    }
  });

  document.getElementById("businessSpeak").addEventListener("click", function () {
    const text = output.textContent.trim();
    if (!text || text === "आपका जवाब यहाँ दिखाई देगा।") {
      status.textContent = "पहले जवाब बनाएं।";
      return;
    }
    speechSynthesis.cancel();
    const voice = new SpeechSynthesisUtterance(text);
    voice.lang = "hi-IN";
    voice.rate = 0.9;
    speechSynthesis.speak(voice);
    status.textContent = "जवाब सुनाया जा रहा है...";
  });

  document.getElementById("businessStop").addEventListener("click", function () {
    speechSynthesis.cancel();
    status.textContent = "आवाज़ रोक दी गई।";
  });

  document.getElementById("businessCopy").addEventListener("click", async function () {
    try {
      await navigator.clipboard.writeText(output.textContent);
      status.textContent = "जवाब कॉपी हो गया!";
    } catch (error) {
      status.textContent = "कॉपी नहीं हुआ।";
    }
  });
});
