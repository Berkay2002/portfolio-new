import type { Project } from "@/types";
import { film } from "../media";

const demo = { en: "A made-up conversation.", sv: "Ett påhittat samtal." };

export const fasttalk: Project = {
  id: "fasttalk",
  name: "FastTalk",
  group: "research",
  entry: "page",
  summary: {
    en: "Talk to a language model and hear it answer, with every step running on your own hardware.",
    sv: "Prata med en språkmodell och hör den svara, med alla steg på din egen hårdvara.",
  },
  color: "#0ea5a4",
  colorInk: "#111111",
  why: {
    en: "I wanted to talk to a language model without sending my voice to someone else’s server, and to see where the waiting time comes from.",
    sv: "Jag ville kunna prata med en språkmodell utan att skicka min röst till någon annans server, och se var väntetiden uppstår.",
  },
  decision: {
    problem: {
      en: "The first version was separate services in Docker. On Windows the sound then has to pass between Windows and a Linux machine, which adds start-up time and more that can fail.",
      sv: "Den första versionen var separata tjänster i Docker. På Windows måste ljudet då passera mellan Windows och en Linuxmaskin, vilket ger längre uppstart och mer som kan gå fel.",
    },
    choice: {
      en: "I started over with one Windows app in Rust. It listens, thinks and speaks on the same graphics card, and is made to work without internet once it is set up.",
      sv: "Jag började om med en enda Windowsapp i Rust. Den lyssnar, tänker och talar på samma grafikkort, och är gjord för att fungera utan internet när den väl är installerad.",
    },
  },
  result: {
    date: "2026-08-11",
    text: {
      en: "You stop talking and it answers, almost at once. In my own test on an RTX 3090 graphics card, the answer began within 0.49 seconds in 95 per cent of the turns.",
      sv: "Du slutar prata och den svarar, nästan direkt. I mitt eget test på ett grafikkort av modellen RTX 3090 började svaret inom 0,49\u00a0sekunder i 95\u00a0procent av replikerna.",
    },
  },
  role: {
    en: "My own project. I made the first version in the course TDDE19 at Linköping University.",
    sv: "Mitt eget projekt. Den första versionen gjorde jag i kursen TDDE19 vid Linköpings universitet.",
  },
  stack: ["Rust", "Tauri", "Python", "FastAPI", "Next.js"],
  milestones: [
    { date: "2025-11-17", title: { en: "Three services", sv: "Tre tjänster" }, text: { en: "Speech to text, a language model and text to speech.", sv: "Tal till text, en språkmodell och text till tal." }, href: "https://github.com/Berkay2002/fasttalk-llm-microservice" },
    { date: "2026-08-10", title: { en: "Version 2 starts over", sv: "Version 2 börjar om" }, text: { en: "One Windows app, without Docker.", sv: "En enda Windowsapp, utan Docker." }, href: "https://github.com/Berkay2002/fasttalk-v2" },
    { date: "2026-08-11", title: { en: "The models are chosen by measuring", sv: "Modellerna väljs genom mätning" }, text: { en: "Speed and memory in the whole chain decide.", sv: "Hastighet och minne i hela kedjan avgör." } },
  ],
  links: [
    { kind: "source", label: { en: "Source code, version 2", sv: "Källkod, version 2" }, href: "https://github.com/Berkay2002/fasttalk-v2" },
    { kind: "source", label: { en: "Source code, version 1", sv: "Källkod, version 1" }, href: "https://github.com/Berkay2002/fasttalk-frontend" },
  ],
  media: [
    film("fasttalk/conversation", { en: "A spoken conversation about fried rice: FastTalk answers, listens to the next question, thinks and answers again. Beside it, the parts that run on the computer are all ready", sv: "Ett talat samtal om stekt ris: FastTalk svarar, lyssnar på nästa fråga, tänker och svarar igen. Bredvid står delarna som körs på datorn, och alla är redo" }, { screen: "desktop", caption: demo }),
    film("fasttalk/conversation-close", { en: "The same conversation up close: the sound wave, what FastTalk is doing and what was last said", sv: "Samma samtal på nära håll: ljudvågen, vad FastTalk gör och det som sades senast" }, { caption: demo }),
  ],
  repos: ["Berkay2002/fasttalk-v2", "Berkay2002/fasttalk-frontend", "Berkay2002/fasttalk-llm-microservice", "Berkay2002/fasttalk-stt-microservice", "Berkay2002/fasttalk-tts-microservice"],
  title: "FastTalk: Real-Time Voice Stack",
  description:
    "Talk with a language model in real time. Three separate services listen, think and speak, and a page in the browser streams the sound and shows how long each step takes.",
  descriptionSv:
    "Prata med en språkmodell i realtid. Tre separata tjänster lyssnar, tänker och talar, och en sida i webbläsaren strömmar ljudet och visar hur lång tid varje steg tar.",
  technologies: [
    "Python",
    "FastAPI",
    "vLLM (OpenAI-compatible)",
    "PydanticAI",
    "Ollama",
    "WebSockets",
    "Faster-whisper",
    "Docker",
    "CUDA/MPS",
    "Whisper VAD STT",
    "Kokoro/Chatterbox TTS",
    "Next.js 16",
    "React 19",
    "Tailwind v4",
    "AudioWorklet API",
    "Radix UI",
    "Recharts",
  ],
  link: "https://github.com/Berkay2002/fasttalk-llm-microservice",
  frontendLink: "https://github.com/Berkay2002/fasttalk-frontend",
  playgroundLink: "/playground/tdde19",
  imageAlt: "FastTalk microservice stack",
  imageAltSv: "FastTalks stack av mikrotjänster",
  detailedDescription:
    "The first version is three separate services that talk over WebSocket and are meant to be connected by a server of your own. The first turns speech into text with Whisper, and notices when you start and stop speaking. The second runs the language model through vLLM and can search the web with DuckDuckGo. Ollama remains as an older alternative without search. The third turns the answer into speech, with Kokoro on the processor or Chatterbox on the graphics card. The page in the browser receives text and sound piece by piece, and the voice stops if you start talking over it. It notes 11 points in time for each turn and works out 9 waiting times from them. The sound is recorded and played beside the page’s main thread, in pieces of about 42 ms, so that the page doesn’t disturb it. The listening service and the language model can run on a graphics card, on a processor or on a Mac with Apple Silicon.",
  detailedDescriptionSv:
    "Den första versionen består av tre separata tjänster som pratar över WebSocket och är tänkta att kopplas ihop av en egen server. Den första gör tal till text med Whisper och märker när du börjar och slutar prata. Den andra kör språkmodellen genom vLLM och kan söka på nätet med DuckDuckGo. Ollama finns kvar som ett äldre alternativ utan sökning. Den tredje gör svaret till tal, med Kokoro på processorn eller Chatterbox på grafikkortet. Sidan i webbläsaren tar emot text och ljud bit för bit, och rösten tystnar om du börjar prata i mun på den. Den noterar 11 tidpunkter för varje replik och räknar ut 9 väntetider av dem. Ljudet spelas in och upp vid sidan av sidans huvudtråd, i bitar på ungefär 42\u00a0ms, så att sidan inte stör det. Tjänsten som lyssnar och språkmodellen kan köras på ett grafikkort, på en processor eller på en Mac med Apple Silicon.",
  features: [
    "Text and sound are streamed the whole way, and an answer can be cut off while it is being made",
    "Whisper listens. Kokoro speaks on the processor, or Chatterbox on the graphics card in several languages",
    "The language model runs through vLLM and can search with DuckDuckGo. Ollama remains as an older alternative",
    "The sound is recorded at 48 kHz, sent in pieces of about 42 ms and played in a separate part of the browser, the AudioWorklet",
    "Nine waiting times for listening, thinking, speaking and the whole chain, with colours that show whether they are good",
    "Separate services in Docker: the listening service and the language model for graphics cards, processors and Apple Silicon, the voice for NVIDIA cards and processors",
    "Three columns with conversations, chat and waiting times. The side columns can be folded away, and you see whether the app is connected, recording or speaking",
  ],
  featuresSv: [
    "Text och ljud strömmas hela vägen, och ett svar kan avbrytas medan det görs",
    "Whisper lyssnar. Kokoro talar på processorn, eller Chatterbox på grafikkortet på flera språk",
    "Språkmodellen körs genom vLLM och kan söka med DuckDuckGo. Ollama finns kvar som ett äldre alternativ",
    "Ljudet spelas in med 48\u00a0kHz, skickas i bitar på ungefär 42\u00a0ms och spelas upp i en egen del av webbläsaren, AudioWorklet",
    "Nio väntetider för att lyssna, tänka, tala och för hela kedjan, med färger som visar om de är bra",
    "Separata tjänster i Docker: den som lyssnar och språkmodellen för grafikkort, processor och Apple Silicon, rösten för NVIDIA-kort och processor",
    "Tre kolumner med samtal, chatt och väntetider. Sidokolumnerna går att fälla ihop, och man ser om appen är ansluten, spelar in eller talar",
  ],
  challenges: [
    "The sound must not be disturbed by what the page draws, so it is recorded and played in a separate part of the browser that cannot reach the page directly. The two still have to agree on what is happening.",
    "The waiting time is spread over three services. The 11 points in time are noted in different places and have to be put together into 9 measures that mean something.",
    "When you talk over the answer, the sound that is already waiting to be played has to be thrown away at once.",
    "The same code has to work on graphics cards, processors and Apple Silicon, without a separate version for each.",
  ],
  challengesSv: [
    "Ljudet får inte störas av det som sidan ritar, så det spelas in och upp i en egen del av webbläsaren som inte når sidan direkt. De två måste ändå vara överens om vad som händer.",
    "Väntetiden är utspridd över tre tjänster. De 11 tidpunkterna noteras på olika ställen och måste sättas ihop till 9 mått som betyder något.",
    "När man pratar i mun på svaret måste ljudet som redan väntar på att spelas upp slängas direkt.",
    "Samma kod måste fungera på grafikkort, processorer och Apple Silicon, utan en egen version för varje.",
  ],
  solution:
    "The services send small, fixed messages to each other over WebSocket. The one that listens decides when you have finished speaking. PydanticAI connects the language model to the search and shortens old conversations. In the browser one processor records, 2,048 sound samples at a time, and adds the time and whether the voice is speaking. Another keeps a small store of sound and plays it. Which machine the listening service and the language model run on is chosen with a Docker file for each kind. The voice service chooses engine and hardware in its settings.",
  solutionSv:
    "Tjänsterna skickar små, bestämda meddelanden till varandra över WebSocket. Den som lyssnar avgör när du har pratat klart. PydanticAI kopplar språkmodellen till sökningen och kortar gamla samtal. I webbläsaren spelar en processor in, 2\u00a0048 ljudprover åt gången, och lägger till tiden och om rösten talar. En annan har ett litet förråd av ljud och spelar upp det. Vilken maskin tjänsten som lyssnar och språkmodellen körs på väljs med en Docker-fil för varje sort. Rösttjänsten väljer motor och hårdvara i sina inställningar.",
  outcome:
    "The first version runs on your own computer as separate services. The page shows how long every step takes and colours the times: a whole turn under 1 s counts as excellent and under 2 s as acceptable. That makes it possible to see which step you are waiting for.",
  outcomeSv:
    "Den första versionen körs på den egna datorn som separata tjänster. Sidan visar hur lång tid varje steg tar och färgar tiderna: en hel replik under 1\u00a0s räknas som utmärkt och under 2\u00a0s som acceptabel. Då går det att se vilket steg man väntar på.",
  githubLink: "https://github.com/Berkay2002/fasttalk-llm-microservice",
  microservices: [
    {
      name: "STT Service",
      description:
        "Turns speech into text with Whisper, notices when someone is speaking and gives the time of every word. It answers over WebSocket, and can also read a sound file or a microphone directly.",
      descriptionSv:
        "Gör tal till text med Whisper, märker när någon pratar och anger tiden för varje ord. Den svarar över WebSocket, och kan också läsa en ljudfil eller en mikrofon direkt.",
      technologies: ["Faster-whisper", "webrtcvad", "FastAPI", "WebSockets", "Docker"],
      link: "https://github.com/Berkay2002/fasttalk-stt-microservice",
    },
    {
      name: "LLM Service",
      description:
        "Runs the language model through vLLM. PydanticAI lets it search with DuckDuckGo and shortens old conversations, and an answer can be cut off halfway. Ollama remains as an older alternative without search.",
      descriptionSv:
        "Kör språkmodellen genom vLLM. PydanticAI låter den söka med DuckDuckGo och kortar gamla samtal, och ett svar kan avbrytas halvvägs. Ollama finns kvar som ett äldre alternativ utan sökning.",
      technologies: [
        "vLLM",
        "PydanticAI",
        "Ollama",
        "FastAPI",
        "WebSockets",
        "Docker",
      ],
      link: "https://github.com/Berkay2002/fasttalk-llm-microservice",
    },
    {
      name: "TTS Service",
      description:
        "Turns text into speech with Kokoro on the processor or Chatterbox on the graphics card, chosen in the settings. Every request gives a WAV file. Kokoro can also make MP3 and tells how far it has come. The Kokoro part builds on the open source project kokoro-tts, and Chatterbox is Resemble AI’s model.",
      descriptionSv:
        "Gör text till tal med Kokoro på processorn eller Chatterbox på grafikkortet, valt i inställningarna. Varje anrop ger en WAV-fil. Kokoro kan också göra MP3 och berättar hur långt den har kommit. Kokoro-delen bygger på projektet kokoro-tts, som har öppen källkod, och Chatterbox är Resemble AI:s modell.",
      technologies: [
        "Kokoro",
        "Chatterbox",
        "PyTorch",
        "Flask",
        "WebSockets",
        "Docker",
      ],
      link: "https://github.com/Berkay2002/fasttalk-tts-microservice",
    },
    {
      name: "Frontend",
      description:
        "The page in the browser. It records and plays the sound, has three columns, shows the nine waiting times in colours and connects again by itself if the connection breaks.",
      descriptionSv:
        "Sidan i webbläsaren. Den spelar in och upp ljudet, har tre kolumner, visar de nio väntetiderna i färg och ansluter igen av sig själv om förbindelsen bryts.",
      technologies: [
        "Next.js 16",
        "React 19",
        "Tailwind v4",
        "AudioWorklet API",
        "Radix UI",
      ],
      link: "https://github.com/Berkay2002/fasttalk-frontend",
    },
  ],
};
