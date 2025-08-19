// OpenAI API utilities

export class OpenAIAssistant {
  constructor(apiKey, assistantId) {
    this.apiKey = apiKey;
    this.assistantId = assistantId;
    this.baseUrl = 'https://api.openai.com/v1';
    this.headers = {
      'Authorization': `Bearer ${this.apiKey}`,
      'Content-Type': 'application/json',
      'OpenAI-Beta': 'assistants=v2'
    };
  }

  async createThread() {
    const response = await fetch(`${this.baseUrl}/threads`, {
      method: 'POST',
      headers: this.headers
    });

    if (!response.ok) {
      throw new Error(`Failed to create thread: ${response.statusText}`);
    }

    return await response.json();
  }

  async addMessageToThread(threadId, content, role = 'user') {
    const response = await fetch(`${this.baseUrl}/threads/${threadId}/messages`, {
      method: 'POST',
      headers: this.headers,
      body: JSON.stringify({
        role,
        content
      })
    });

    if (!response.ok) {
      throw new Error(`Failed to add message: ${response.statusText}`);
    }

    return await response.json();
  }

  async runAssistant(threadId, instructions = null) {
    const body = {
      assistant_id: this.assistantId
    };

    if (instructions) {
      body.instructions = instructions;
    }

    const response = await fetch(`${this.baseUrl}/threads/${threadId}/runs`, {
      method: 'POST',
      headers: this.headers,
      body: JSON.stringify(body)
    });

    if (!response.ok) {
      throw new Error(`Failed to run assistant: ${response.statusText}`);
    }

    return await response.json();
  }

  async waitForRunCompletion(threadId, runId, maxAttempts = 30) {
    for (let i = 0; i < maxAttempts; i++) {
      const response = await fetch(`${this.baseUrl}/threads/${threadId}/runs/${runId}`, {
        headers: this.headers
      });

      if (!response.ok) {
        throw new Error(`Failed to check run status: ${response.statusText}`);
      }

      const run = await response.json();

      if (run.status === 'completed') {
        return run;
      } else if (run.status === 'failed' || run.status === 'cancelled' || run.status === 'expired') {
        throw new Error(`Run ${run.status}: ${run.last_error?.message || 'Unknown error'}`);
      }

      // Wait 1 second before checking again
      await new Promise(resolve => setTimeout(resolve, 1000));
    }

    throw new Error('Run timed out');
  }

  async getThreadMessages(threadId) {
    const response = await fetch(`${this.baseUrl}/threads/${threadId}/messages`, {
      headers: this.headers
    });

    if (!response.ok) {
      throw new Error(`Failed to get messages: ${response.statusText}`);
    }

    return await response.json();
  }

  async generateResponse(emailContent, customInstructions = null) {
    try {
      // Create thread
      const thread = await this.createThread();

      // Add email content as message
      const prompt = customInstructions
        ? `${customInstructions}\n\nEmail to respond to:\n${emailContent}`
        : `Please generate a professional and appropriate email response to the following email:\n\n${emailContent}`;

      await this.addMessageToThread(thread.id, prompt);

      // Run assistant
      const run = await this.runAssistant(thread.id);

      // Wait for completion
      await this.waitForRunCompletion(thread.id, run.id);

      // Get response
      const messages = await this.getThreadMessages(thread.id);
      const assistantMessage = messages.data.find(msg => msg.role === 'assistant');

      if (assistantMessage && assistantMessage.content[0]?.text) {
        return {
          success: true,
          response: assistantMessage.content[0].text.value,
          threadId: thread.id
        };
      } else {
        throw new Error('No response generated');
      }

    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  async testConnection() {
    try {
      const response = await fetch(`${this.baseUrl}/assistants/${this.assistantId}`, {
        headers: this.headers
      });

      if (response.ok) {
        const assistant = await response.json();
        return {
          success: true,
          assistant: assistant
        };
      } else {
        const error = await response.json();
        return {
          success: false,
          error: error.error?.message || 'Unknown error'
        };
      }
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }
}

export default OpenAIAssistant;
