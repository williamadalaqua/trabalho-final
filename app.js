import express from 'express';
import session from 'express-session';
import cookieParser from 'cookie-parser';

const app = express();

const host = '0.0.0.0';
const porta = 4090;

let listaLivros = [];
let listaLeitores = [];

app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use(
    session({
        secret: 'C84v3',
        resave: false,
        saveUninitialized: false,
    })
);

function estaAutenticado(requisicao, resposta, proximo) {
    if (requisicao.session.logado) {
        proximo();
    } else {
        resposta.redirect('/login');
    }
}


app.get('/', estaAutenticado, (requisicao, resposta) => {

    const ultimo = requisicao.cookies?.UltimoAcesso || 'Primeiro acesso';

    resposta.write(`
    <html lang="pt-br">
    <head>
        <meta charset="UTF-8">
        <title>Menu</title>

        <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.8/dist/css/bootstrap.min.css" rel="stylesheet">

        <style>
            body{
                background-image: url("https://plus.unsplash.com/premium_photo-1664300897489-fd98eee64faf?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D");
                background-size: cover;
                background-position: center;
                min-height: 100vh;
            }

            .card-menu{
                backdrop-filter: blur(6px);
                background: rgba(255,255,255,0.85);
            }
        </style>
    </head>

    <body>
    `);

    resposta.write(`
    <nav class="navbar navbar-expand-lg bg-body-tertiary">

        <div class="container-fluid">

            <a class="navbar-brand" href="/">MENU</a>

            <button class="navbar-toggler" data-bs-toggle="collapse" data-bs-target="#menu">
                <span class="navbar-toggler-icon"></span>
            </button>

            <div class="collapse navbar-collapse" id="menu">

                <ul class="navbar-nav me-auto">

                    <li class="nav-item dropdown">
                        <a class="nav-link dropdown-toggle" data-bs-toggle="dropdown">
                            CADASTROS
                        </a>

                        <ul class="dropdown-menu">

                            <li><h6 class="dropdown-header">Livros</h6></li>
                            <li><a class="dropdown-item" href="/cadastrolivro">Cadastrar Livro</a></li>
                            <li><a class="dropdown-item" href="/listalivros">Lista Livros</a></li>

                            <li><hr class="dropdown-divider"></li>

                            <li><h6 class="dropdown-header">Leitores</h6></li>
                            <li><a class="dropdown-item" href="/cadastroleitores">Cadastrar Leitor</a></li>
                            <li><a class="dropdown-item" href="/listaleitores">Lista Leitores</a></li>

                        </ul>
                    </li>

                    <li class="nav-item">
                        <a class="nav-link" href="/login">LOGIN</a>
                    </li>

                    <li class="nav-item">
                        <a class="nav-link" href="/logout">LOGOUT</a>
                    </li>

                </ul>

            </div>
        </div>
    </nav>
    `);

    resposta.write(`
    <div class="container mt-5">

        <div class="card card-menu p-4 shadow text-center">
            <h2>Bem-vindo ao sistema</h2>
            <div class="alert alert-info mt-3">
                Ultimo acesso: ${ultimo}
            </div>
        </div>

    </div>
    `);

    resposta.write(`
    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.8/dist/js/bootstrap.bundle.min.js"></script>
    </body>
    </html>
    `);

    resposta.end();
});

app.get('/login', (requisicao, resposta) => {
    if (requisicao.session.logado) {
        return resposta.redirect('/');
    }

    resposta.send(`
    <html>
    <head>
        <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.8/dist/css/bootstrap.min.css" rel="stylesheet">
    </head>

    <body class="bg-light">
        <div class="container d-flex justify-content-center align-items-center vh-100">
            <div class="card shadow p-4" style="width: 350px;">
                <h3 class="text-center mb-3">Login</h3>
                <form method="POST">
                    <input name="email" class="form-control mb-2" placeholder="Email">
                    <input name="senha" type="password" class="form-control mb-3" placeholder="Senha">
                    <button class="btn btn-primary w-100">Entrar</button>
                </form>
            </div>
        </div>
    </body>
    </html>
    `);
});

app.post('/login', (requisicao, resposta) => {
    const email = requisicao.body.email;
    const senha = requisicao.body.senha;

    if (!email || !senha) {
        
        let html = `
        <html>
        <head>
            <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.8/dist/css/bootstrap.min.css" rel="stylesheet">
        </head>
        <body class="container mt-5">
        <form method="POST" class="w-25">
            <h3>Login</h3>
            
            <input name="email" value="${email || ''}" class="form-control mb-2">
            ${!email ? '<div class="alert alert-danger">Informe email</div>' : ''}
           
            <input name="senha" type="password" class="form-control mb-2">
            ${!senha ? '<div class="alert alert-danger">Informe senha</div>' : ''}
            
            <button class="btn btn-primary w-100">Entrar</button>

        </form>
        </body>
        </html>
        `;
        resposta.send(html);

    } else if (email === "admin@email.com" && senha === "123") {
        
        requisicao.session.logado = true;
        requisicao.session.mensagem = "Login realizado com sucesso!";
        resposta.cookie('UltimoAcesso', new Date().toLocaleString());
        resposta.redirect('/');
    } else {
        
        let html = `
        <html>
        <head>
            <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.8/dist/css/bootstrap.min.css" rel="stylesheet">
        </head>
        <body class="container mt-5">
        <form method="POST" class="w-25">
            <h3>Login</h3>
            
            <input name="email" value="${email}" class="form-control mb-2">
            <input name="senha" type="password" class="form-control mb-2">
            
            <div class="alert alert-danger">Email ou senha incorretos!</div>
            
            <button class="btn btn-primary w-100">Entrar</button>
        </form>
        </body>
        </html>
        `;
        resposta.send(html);
    }
});

app.get('/cadastrolivro', estaAutenticado, (requisicao, resposta) => {
    resposta.send(`
    <html>
    <head>
        <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.8/dist/css/bootstrap.min.css" rel="stylesheet">
    </head>
    <body class="container mt-5">
        <h3>Cadastro de Livro</h3>
        <form method="POST">
            <input name="titulo" class="form-control mb-2" placeholder="Título">
            <input name="autor" class="form-control mb-2" placeholder="Autor">
            <input name="isbn" class="form-control mb-2" placeholder="ISBN">
            <button class="btn btn-success">Cadastrar</button>
            <a href="/" class="btn btn-secondary">Voltar</a>
        </form>
    </body>
    </html>
    `);
});

app.post('/cadastrolivro', estaAutenticado, (requisicao, resposta) => {
    
    const titulo = requisicao.body.titulo;
    const autor = requisicao.body.autor;
    const isbn  = requisicao.body.isbn;

    if (!titulo || !autor || !isbn) {
        
        let html = `
        <html>
        <head>
            <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.8/dist/css/bootstrap.min.css" rel="stylesheet">
        </head>
        <body class="container mt-5">
            <h3>Cadastro de Livro</h3>
            <form method="POST">
                <input name="titulo" value="${titulo || ''}" class="form-control mb-2" placeholder="Título">
                ${!titulo ? '<div class="alert alert-danger">Informe o título</div>' : ''}
                <input name="autor" value="${autor || ''}" class="form-control mb-2" placeholder="Autor">
                ${!autor ? '<div class="alert alert-danger">Informe o autor</div>' : ''}
                <input name="isbn" value="${isbn || ''}" class="form-control mb-2" placeholder="ISBN">
                ${!isbn ? '<div class="alert alert-danger">Informe o ISBN</div>' : ''}
                <button class="btn btn-success">Cadastrar</button>
                <a href="/" class="btn btn-secondary">Voltar</a>
            </form>
        </body>
        </html>
        `;
        resposta.send(html);
    } else {
        
        listaLivros.push({ 
            "titulo": titulo,
            "autor": autor,
            "isbn": isbn,
        });
    
        resposta.redirect('/listalivros');
    }
});

app.get('/listalivros', estaAutenticado, (requisicao, resposta) => {
    let html = `
    <html>
    <head>
        <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.8/dist/css/bootstrap.min.css" rel="stylesheet">
    </head>
    <body class="container mt-5">
        <h3>Lista de Livros</h3>
        <table class="table">
            <tr>
                <th>Título</th>
                <th>Autor</th>
                <th>ISBN</th>
            </tr>
    `;

    for (let livro of listaLivros) {
        html += `
            <tr>
                <td>${livro.titulo}</td>
                <td>${livro.autor}</td>
                <td>${livro.isbn}</td>
            </tr>
        `;
    }

    html += `
        </table>
        <a href="/cadastrolivro" class="btn btn-success">Continuar Cadastro</a>
        <a href="/" class="btn btn-secondary">Voltar</a>
    </body>
    </html>
    `;

    resposta.send(html);
});



app.get('/cadastroleitores', estaAutenticado, (requisicao, resposta) => {

    let options = '';

    for (let l of listaLivros) {
        options += `<option>${l.titulo}</option>`;
    }

    resposta.send(`
    <html>
    <head>
        <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.8/dist/css/bootstrap.min.css" rel="stylesheet">
    </head>

    <body class="container mt-5">

    <h3>Cadastro Leitor</h3>

    <form method="POST">

        <input name="nome" class="form-control mb-2" placeholder="Nome">
        <input name="cpf" class="form-control mb-2" placeholder="CPF">
        <input name="telefone" class="form-control mb-2" placeholder="Telefone">

        <input type="date" name="emprestimo" class="form-control mb-2">
        <input type="date" name="devolucao" class="form-control mb-2">

        <select name="livro" class="form-control mb-2">
            ${options}
        </select>

        <button class="btn btn-success">Cadastrar</button>
        <a href="/" class="btn btn-secondary">Voltar</a>

    </form>

    </body>
    </html>
    `);
});

app.post('/cadastroleitores', estaAutenticado, (requisicao, resposta) => {

    const nome = requisicao.body.nome;
    const cpf = requisicao.body.cpf;
    const telefone = requisicao.body.telefone.telefone;
    const emprestimo = requisicao.body.emprestimo;
    const devolucao = requisicao.body.devolucao;
    const livro = requisicao.body.livro;

    if (!nome || !cpf || !telefone || !emprestimo || !devolucao || !livro) {

        let options = '';

        for (let l of listaLivros) {
            options += `<option ${livro === l.titulo ? 'selected' : ''}>${l.titulo}</option>`;
        }

        let html = `
        <html>
        <head>
            <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.8/dist/css/bootstrap.min.css" rel="stylesheet">
        </head>

        <body class="container mt-5">

        <h3>Cadastro Leitor</h3>

        <form method="POST">
        `;

        html += `<input name="nome" value="${nome || ''}" class="form-control mb-2" placeholder="Nome">`;
        if (!nome) html += `<div class="alert alert-danger">Informe o nome</div>`;

        html += `<input name="cpf" value="${cpf || ''}" class="form-control mb-2" placeholder="CPF">`;
        if (!cpf) html += `<div class="alert alert-danger">Informe o CPF</div>`;

        html += `<input name="telefone" value="${telefone || ''}" class="form-control mb-2" placeholder="Telefone">`;
        if (!telefone) html += `<div class="alert alert-danger">Informe o telefone</div>`;

        html += `<input type="date" name="emprestimo" value="${emprestimo || ''}" class="form-control mb-2">`;
        if (!emprestimo) html += `<div class="alert alert-danger">Informe data de emprestimo</div>`;

        html += `<input type="date" name="devolucao" value="${devolucao || ''}" class="form-control mb-2">`;
        if (!devolucao) html += `<div class="alert alert-danger">Informe data de devolucao</div>`;

        html += `
        <select name="livro" class="form-control mb-2">
            ${options}
        </select>
        `;
        if (!livro) html += `<div class="alert alert-danger">Selecione um livro</div>`;

        html += `
            <button class="btn btn-success">Cadastrar</button>
            <a href="/" class="btn btn-secondary">Voltar</a>
        </form>

        </body>
        </html>
        `;

        resposta.send(html);
    }else {

        listaLeitores.push({ 
            "nome": nome, 
            "cpf": cpf,
            "telefone": telefone,
            "emprestimo": emprestimo,
            "devolucao": devolucao,
            "livro": livro
        });

        resposta.redirect('/listaleitores');
    }

});



app.get('/listaleitores', estaAutenticado, (requisicao, resposta) => {

    resposta.write(`
    <html>
    <head>
        <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.8/dist/css/bootstrap.min.css" rel="stylesheet">
    </head>

    <body class="container mt-5">

    <h3>Lista de Leitores</h3>

    <table class="table">
        <tr>
            <th>Nome</th>
            <th>Livro</th>
        </tr>
    `);

    for (let l of listaLeitores) {
        resposta.write(`
        <tr>
            <td>${l.nome}</td>
            <td>${l.livro}</td>
        </tr>
        `);
    }

    resposta.write(`
        </table>

            <a href="/cadastroleitores" class="btn btn-success">Continuar Cadastro</a>
            <a href="/" class="btn btn-secondary">Voltar</a>

    </body>
    </html>
    `);
    resposta.end(); 
});



app.get('/logout', (requisicao, resposta) => {
    requisicao.session.destroy();
    resposta.redirect('/login');
});



app.listen(porta, host, () => {
    console.log(`Servidor rodando em http://localhost:${porta}`);
});