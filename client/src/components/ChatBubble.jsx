const ChatBubble = ({ isSent, children }) => (
  <div
    className={`chat-bubble flex flex-col ${
      isSent ? "chat-bubble-primary" : "bg-base-200 text-base-content"
    }`}
  >
    {children}
  </div>
);

export default ChatBubble;
