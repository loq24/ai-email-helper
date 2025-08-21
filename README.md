# AI Email Helper - Chrome Extension

A Chrome extension that reads Gmail messages and generates AI-powered responses using OpenAI's Assistant API, similar to how Grammarly works with Gmail.

## Features

- 🤖 **AI-Powered Responses**: Generate professional email responses using OpenAI's Assistant API
- 📧 **Gmail Integration**: Seamlessly reads email content and inserts responses directly into Gmail
- ⚙️ **Easy Configuration**: Simple setup with OpenAI API key and Assistant ID
- 🎨 **Modern UI**: Built with React and TailwindCSS
- 🔒 **Privacy Focused**: All processing happens through your own OpenAI account

## Prerequisites

1. **OpenAI Account**: You need an OpenAI account with API access
2. **OpenAI API Key**: Get your API key from [OpenAI Platform](https://platform.openai.com/api-keys)
3. **OpenAI Assistant**: Create an assistant in the [OpenAI Playground](https://platform.openai.com/assistants)

## Installation

### 1. Build the Extension

```bash
# Install dependencies
npm install

# Build the extension
npm run build
```

### 2. Load in Chrome

1. Open Chrome and go to `chrome://extensions/`
2. Enable "Developer mode" (toggle in top right)
3. Click "Load unpacked"
4. Select the `dist` folder from this project

### 3. Configure the Extension

1. Click the extension icon in your browser toolbar
2. Go to the "Settings" tab
3. Enter your OpenAI API Key
4. Enter your Assistant ID (starts with "asst\_")
5. Click "Test Connection" to verify
6. Click "Save Settings"

## Usage

### Basic Usage

1. **Open Gmail** and navigate to any email conversation
2. **Click the extension icon** to open the popup
3. **Click "Generate Response"** - the extension will automatically detect the email content
4. **Review the generated response** in the popup
5. **Click "Insert to Gmail"** to add the response to your compose area

### Advanced Features

- **Copy Response**: Copy the generated response to clipboard
- **Multiple Emails**: The extension reads the most recent email in a conversation thread
- **Compose Window Integration**: AI Assistant button appears in Gmail compose toolbars

## Creating Your OpenAI Assistant

1. Go to [OpenAI Assistants](https://platform.openai.com/assistants)
2. Click "Create Assistant"
3. Configure your assistant with instructions like:

```
You are a professional email assistant. Generate concise, professional, and contextually appropriate email responses.

Guidelines:
- Keep responses brief but complete
- Match the tone of the original email
- Be polite and professional
- Include relevant details from the original message
- End with an appropriate closing

Always generate only the email body content, no subject lines or signatures unless specifically requested.
```

4. Save the assistant and copy the Assistant ID (starts with "asst\_")

## Development

### Project Structure

```
src/
├── popup/          # React popup interface
├── content/        # Gmail content script
├── background/     # Chrome extension background script
├── components/     # React components
└── utils/          # Utility functions
```

### Scripts

```bash
# Development build with watching
npm run dev

# Production build
npm run build

# Build TailwindCSS
npm run build:tailwind
```

### Technologies Used

- **React 18**: UI framework
- **TailwindCSS**: Styling
- **Webpack**: Bundling
- **Chrome Extensions Manifest V3**: Extension platform
- **OpenAI Assistant API**: AI response generation

## Privacy & Security

- **No data storage**: The extension doesn't store your email content
- **Secure API calls**: All OpenAI requests use HTTPS
- **Local processing**: Email reading happens locally in your browser
- **Your API key**: You control your own OpenAI account and usage

## Troubleshooting

### Extension not working?

1. Check that you're on `mail.google.com`
2. Refresh the Gmail page
3. Check the extension is enabled in `chrome://extensions/`

### Can't detect email content?

1. Make sure you're viewing an email conversation
2. Try clicking on the email to ensure it's selected
3. Refresh the page and try again

### API errors?

1. Verify your OpenAI API key is correct
2. Check your OpenAI account has credits
3. Ensure your Assistant ID is valid
4. Test the connection in Settings

### Generated response not inserting?

1. Click in the compose text area first
2. Make sure you have a compose window open
3. Try copying the response and pasting manually

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License - see LICENSE file for details

## Support

For issues and questions:

1. Check the troubleshooting section above
2. Review Chrome extension console logs
3. Check OpenAI API status
4. Create an issue in this repository

---

**Note**: This extension requires your own OpenAI API key and assistant. Usage costs are based on your OpenAI plan and API usage.
