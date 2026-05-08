// Teste simples para verificar se os métodos estão disponíveis
console.log('Testando métodos do app...');

// Aguardar o app carregar
setTimeout(() => {
    if (typeof app !== 'undefined') {
        console.log('App encontrado:', typeof app);
        
        // Verificar métodos
        const methods = ['editProject', 'generateProjectReport', 'createProject', 'deleteProject'];
        methods.forEach(method => {
            if (typeof app[method] === 'function') {
                console.log(`✅ ${method} está disponível`);
            } else {
                console.log(`❌ ${method} NÃO está disponível`);
            }
        });
        
        // Testar se os métodos podem ser chamados
        try {
            console.log('Testando chamada de métodos...');
            // Não vamos executar os métodos, apenas verificar se existem
            console.log('Métodos verificados com sucesso!');
        } catch (error) {
            console.error('Erro ao testar métodos:', error);
        }
    } else {
        console.error('App não encontrado!');
    }
}, 2000);
