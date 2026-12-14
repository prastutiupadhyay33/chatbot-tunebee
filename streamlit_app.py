
import streamlit as st
from google import genai
from google.genai import types

# ---------------- PAGE CONFIG ----------------
st.set_page_config(
    page_title="TuneBee AI Chatbot",
    page_icon="🎵",
    layout="wide"
)

# ---------------- CUSTOM DESIGN ----------------
st.markdown("""
<style>
.stApp {
    background: linear-gradient(135deg, #10101c, #19142b);
    color: white;
}
.main-title {
    text-align: center;
    font-size: 42px;
    font-weight: bold;
    color: #b99aff;
}
.subtitle {
    text-align: center;
    color: #c5bddb;
    font-size: 16px;
}
.stChatMessage {
    background-color: #26213a;
    border-radius: 12px;
    padding: 12px;
}
.stChatInput {
    border: 1px solid #9470e8;
}
</style>
""", unsafe_allow_html=True)

# ---------------- HEADER ----------------
st.markdown(
    '<div class="main-title">🎵 TuneBee AI</div>',
    unsafe_allow_html=True
)
st.markdown(
    '<div class="subtitle">Your intelligent AI chatbot companion</div>',
    unsafe_allow_html=True
)

st.divider()

# ---------------- SIDEBAR ----------------
with st.sidebar:
    st.title("🎵 TuneBee")
    st.write("Your AI assistant")

    if st.button("➕ New Chat", use_container_width=True):
        st.session_state.messages = []
        st.rerun()

    st.markdown("---")
    st.caption("Powered by Google Gemini")

    st.caption("Ask questions, explore ideas and learn something new.")

# ---------------- API CLIENT ----------------
@st.cache_resource
def get_client(api_key):
    return genai.Client(api_key=api_key)

try:
    api_key = st.secrets["GEMINI_API_KEY"]
    client = get_client(api_key)
except Exception:
    st.error(
        "Gemini API key is missing. "
        "Please configure GEMINI_API_KEY in Streamlit Secrets."
    )
    st.stop()

# ---------------- CHAT HISTORY ----------------
if "messages" not in st.session_state:
    st.session_state.messages = []

# ---------------- DISPLAY OLD MESSAGES ----------------
for message in st.session_state.messages:
    with st.chat_message(message["role"]):
        st.markdown(message["content"])

# ---------------- CHAT INPUT ----------------
prompt = st.chat_input("💬 Message TuneBee...")

if prompt:

    # Display user message
    st.session_state.messages.append({
        "role": "user",
        "content": prompt
    })

    with st.chat_message("user"):
        st.markdown(prompt)

    # Prepare conversation history
    contents = []

    for message in st.session_state.messages[-20:]:
        role = "user" if message["role"] == "user" else "model"

        contents.append(
            types.Content(
                role=role,
                parts=[
                    types.Part.from_text(text=message["content"])
                ]
            )
        )

    # Generate AI response
    with st.chat_message("assistant"):
        with st.spinner("TuneBee is thinking..."):
            try:
                response = client.models.generate_content(
                    model="gemini-3.8-flash",
                    contents=contents,
                    config=types.GenerateContentConfig(
                        system_instruction=(
                            "You are TuneBee, a friendly, helpful, "
                            "professional AI assistant. Give clear, "
                            "accurate and easy-to-understand answers."
                        ),
                        temperature=0.7,
                        max_output_tokens=1500
                    )
                )

                answer = response.text or "I couldn't generate a response. Please try again."

                st.markdown(answer)

                st.session_state.messages.append({
                    "role": "assistant",
                    "content": answer
                })

            except Exception as e:
                st.error(
                    "Unable to connect to Gemini. "
                    "Please check your API key and model availability."
                )
                st.caption(str(e))
                st.session_state.messages.pop()

# ---------------- FOOTER ----------------
st.divider()
st.markdown(
    "<center><small>Made with ❤️ using Streamlit and Google Gemini</small></center>",
    unsafe_allow_html=True
)
