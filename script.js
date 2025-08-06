document.addEventListener('DOMContentLoaded', () => {
  const checkboxes = document.querySelectorAll('input[type="checkbox"]');
  const totalDisplay = document.getElementById('totalPedido');
  const pedidoForm = document.getElementById('pedidoForm');
  const modal = new bootstrap.Modal(document.getElementById('modalConfirmacao'));
  const totalModal = document.getElementById('totalModal');
  const qrCodeContainer = document.getElementById('qrcode');
  let qr;

  // Capitaliza só a primeira letra (ex: xisMega -> XisMega)
  function capitalizeFirstLetter(string) {
    return string.charAt(0).toUpperCase() + string.slice(1);
  }

  // Ativa/desativa campo quantidade
  checkboxes.forEach(cb => {
    cb.addEventListener('change', () => {
      const id = cb.id;
      const qtdInput = document.getElementById('qtd' + capitalizeFirstLetter(id));
      if (qtdInput) {
        qtdInput.disabled = !cb.checked;
        if (!cb.checked) qtdInput.value = 1; // reseta quantidade
      }
      atualizarTotal();
      salvarPedidoLocalStorage();
    });
  });

  // Atualiza total ao mudar quantidade com validação
  const qtdInputs = document.querySelectorAll('input[type="number"]');
  qtdInputs.forEach(input => {
    input.addEventListener('input', () => {
      if (input.value === '' || input.value < 1) input.value = 1;
      input.value = Math.floor(input.value); // força inteiro
      atualizarTotal();
      salvarPedidoLocalStorage();
    });
  });

  function atualizarTotal() {
    let total = 0;
    checkboxes.forEach(cb => {
      if (cb.checked) {
        const price = parseFloat(cb.getAttribute('data-price'));
        const qtdInput = document.getElementById('qtd' + capitalizeFirstLetter(cb.id));
        const quantidade = qtdInput ? parseInt(qtdInput.value) : 1;
        total += price * quantidade;
      }
    });

    // Animação simples no total
    totalDisplay.style.transition = 'color 0.3s ease';
    totalDisplay.style.color = '#7f0000';
    setTimeout(() => {
      totalDisplay.style.color = '#b71c1c';
    }, 300);

    totalDisplay.textContent = total.toFixed(2);
    return total;
  }

  // Salvar pedido no localStorage
  function salvarPedidoLocalStorage() {
    const pedido = [];
    checkboxes.forEach(cb => {
      if (cb.checked) {
        const qtdInput = document.getElementById('qtd' + capitalizeFirstLetter(cb.id));
        pedido.push({
          id: cb.id,
          quantidade: qtdInput ? parseInt(qtdInput.value) : 1,
          name: cb.getAttribute('data-name'),
          price: parseFloat(cb.getAttribute('data-price'))
        });
      }
    });
    localStorage.setItem('pedidoSaborESabor', JSON.stringify(pedido));
  }

  // Restaurar pedido do localStorage
  function restaurarPedidoLocalStorage() {
    const pedido = JSON.parse(localStorage.getItem('pedidoSaborESabor'));
    if (pedido && pedido.length) {
      pedido.forEach(item => {
        const cb = document.getElementById(item.id);
        const qtdInput = document.getElementById('qtd' + capitalizeFirstLetter(item.id));
        if (cb && qtdInput) {
          cb.checked = true;
          qtdInput.disabled = false;
          qtdInput.value = item.quantidade;
        }
      });
      atualizarTotal();
    }
  }

  // Limpar pedido (se quiser usar)
  function limparPedido() {
    checkboxes.forEach(cb => {
      const qtdInput = document.getElementById('qtd' + capitalizeFirstLetter(cb.id));
      cb.checked = false;
      if (qtdInput) {
        qtdInput.disabled = true;
        qtdInput.value = 1;
      }
    });
    atualizarTotal();
    localStorage.removeItem('pedidoSaborESabor');
  }

  // Evento submit do formulário
  pedidoForm.addEventListener('submit', e => {
    e.preventDefault();
    const total = atualizarTotal();

    if (total === 0) {
      alert('Por favor, selecione pelo menos um item para fazer o pedido.');
      return;
    }

    qrCodeContainer.innerHTML = '';

    const chavePix = "seu-email@exemplo.com"; // sua chave pix fictícia
    const valor = total.toFixed(2);

    // Link simples para gerar QR code (exemplo)
    const linkPix = `https://pix.qr-code-generator.com/api/v1/pix?key=${encodeURIComponent(chavePix)}&amount=${valor}`;

    qr = new QRCode(qrCodeContainer, {
      text: linkPix,
      width: 160,
      height: 160,
      correctLevel: QRCode.CorrectLevel.H
    });

    totalModal.textContent = valor;
    modal.show();
  });

  // Restaura pedido ao carregar
  restaurarPedidoLocalStorage();

  // Botão limpar pedido (se quiser ativar)
  /*
  const btnLimpar = document.createElement('button');
  btnLimpar.textContent = 'Limpar Pedido';
  btnLimpar.className = 'btn btn-secondary my-3';
  pedidoForm.appendChild(btnLimpar);
  btnLimpar.addEventListener('click', e => {
    e.preventDefault();
    limparPedido();
  });
  */
});
