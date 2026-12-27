const connections = {
  openai: {
    command: '/provider openai',
    instructions: 'Sign in with the Codex CLI first. At the JiGinn task prompt, select that connection for this task. Use /model to pick a model and reasoning level.',
  },
  claude: {
    command: '/provider claude',
    instructions: 'Sign in with the Claude CLI, then choose it in the JiGinn task prompt. Add a model ID after the command to select a specific model.',
  },
  qwen: {
    command: 'jiginn connect',
    instructions: 'Serve a Qwen model on a compatible chat endpoint. Run this command in your shell and supply the endpoint and the exact model ID your server exposes.',
  },
  vllm: {
    command: 'jiginn connect',
    instructions: 'Start your vLLM server with its OpenAI-compatible chat API. Run this command in your shell to configure the endpoint, served model name, and key if required.',
  },
}

export function initConnections() {
  const panel = document.querySelector('#connection')
  const code = panel.querySelector('code')
  const status = panel.querySelector('.copy-status')
  for (const trigger of document.querySelectorAll('[data-provider]')) {
    trigger.setAttribute('aria-haspopup', 'dialog')
    trigger.addEventListener('click', () => {
      const provider = connections[trigger.dataset.provider]
      panel.querySelector('img').src = trigger.querySelector('img').src
      panel.querySelector('h2').textContent = trigger.textContent
      panel.querySelector('p').textContent = provider.instructions
      code.textContent = provider.command
      status.textContent = ''
      panel.showModal()
    })
  }
  panel.querySelector('.command button').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(code.textContent)
      status.textContent = 'Command copied'
    } catch {
      window.getSelection().selectAllChildren(code)
      status.textContent = 'Select and copy the command above.'
    }
  })
}

export function initDistribution(release) {
  if (!release) return
  for (const button of document.querySelectorAll('[data-open="get"]')) {
    button.querySelector('span').textContent = 'Get JiGinn'
    button.querySelector('svg').classList.add('download')
    button.querySelector('use').setAttribute('href', '/icons/ui.svg#download')
  }
  const box = document.querySelector('#distribution')
  const link = box.querySelector('a')
  box.querySelector('p').textContent = release.version + ' · ' + release.platform
  link.href = release.url
  link.textContent = 'Download JiGinn'
}
