document.addEventListener("DOMContentLoaded", function () {
  const send = document.getElementById("send");
  const prompt = document.getElementById("prompt");
  const response = document.getElementById("response");
  const mic = document.getElementById("mic");
  const speak = document.getElementById("speak");
  const stopVoice = document.getElementById("stopVoice");
  const voiceStatus = document.getElementById("voiceStatus");

  const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;

  let recognition = null;
  let shouldSend = false;

  function status(message) {
    voiceStatus.textContent = message;
  }

  function speakReply(text) {
    if (!("speechSynthesis" in window) || !text) {
      status("आपके ब्राउज़र में आवाज़ की सुविधा उपलब्ध नहीं है।");
      return;
    }

    speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "hi-IN";
    utterance.rate = 0.9;
    utterance.pitch = 1.08;

    const voices = speechSynthesis.getVoices();

    const hindiVoices = voices.filter(v =>
      v.lang.toLowerCase().startsWith("hi")
    );

    const femaleVoice = hindiVoices.find(v =>
      /female|woman|heera|kalpana|swara|aditi/i.test(v.name)
    );

    if (femaleVoice) {
      utterance.voice = femaleVoice;
    } else if (hindiVoices.length > 0) {
      utterance.voice = hindiVoices[0];
    }

    utterance.onstart = () => status("MY AI जवाब सुना रहा है...");
    utterance.onend = () => status("जवाब पूरा हुआ। अब आप बोल सकते हैं।");
    utterance.onerror = () => status("आवाज़ चलाने में समस्या हुई।");

    speechSynthesis.speak(utterance);
  }

  async function sendMessage() {
    const message = prompt.value.trim();

    if (!message) {
      response.textContent = "पहले अपना सवाल लिखिए या बोलिए।";
      return;
    }

    send.disabled = true;
    response.textContent = "MY AI सोच रहा है...";
    status("आपका जवाब तैयार हो रहा है...");

    try {
      const result = await fetch("http://127.0.0.1:8000/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message })
      });

      const data = await result.json();

      if (!result.ok || data.error) {
        response.textContent = "समस्या: " +
          (data.error || "AI जवाब नहीं दे पाया।");
        status("जवाब नहीं मिला।");
        return;
      }

      response.textContent = data.reply || "कोई जवाब नहीं मिला।";
      speakReply(data.reply);

    } catch (error) {
      response.textContent =
        "MY AI सर्वर से कनेक्शन नहीं हो पाया।";
      status("सर्वर की जाँच करें।");
      console.log("MY AI connection error:", error);
    } finally {
      send.disabled = false;
    }
  }

  send.addEventListener("click", sendMessage);

  prompt.addEventListener("keydown", function (event) {
    if (event.key === "Enter") sendMessage();
  });

  mic.addEventListener("click", function () {
    prompt.focus();
    status("अब कीबोर्ड के माइक 🎙️ से बोलकर सवाल लिखें।");
  });

  speak.addEventListener("click", function () {
    speakReply(response.textContent);
  });

  stopVoice.addEventListener("click", function () {
    shouldSend = false;

    if (recognition) recognition.abort();

    if ("speechSynthesis" in window) {
      speechSynthesis.cancel();
    }

    mic.disabled = false;
    status("आवाज़ रोक दी गई।");
  });

  if ("speechSynthesis" in window) {
    speechSynthesis.getVoices();
  }
});

document.addEventListener("DOMContentLoaded", function () {
  const testMic = document.getElementById("mic");
  if (testMic) {
    testMic.addEventListener("click", function () {
      document.getElementById("voiceStatus").textContent =
        "TEST SUCCESS: बटन काम कर रहा है।";
    });
  }
});
