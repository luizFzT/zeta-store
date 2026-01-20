import { useState, useEffect } from 'react';
import {
    parseListaAtacadista,
    verificarProdutosExistentes,
    publicarListaDia,
    uploadImagem,
    getMargens,
    atualizarMargem,
    CATEGORIA_MAP,
    type ProdutoParsed
} from '../services/adminService';
import { getCategorias, getProdutosDia } from '../services/productsService';
import { getCupons, criarCupom, toggleCupom, excluirCupom, gerarCodigoCupom, type Cupom } from '../services/cuponsService';
import { gerarReciboPDF, type DadosRecibo } from '../services/receiptService';
import type { Categoria, ProdutoDiario } from '../types';
import styles from './Admin.module.css';

const ADMIN_PASSWORD = 'zeta2024'; // Senha simples para acesso

interface ProdutoComCategoria extends ProdutoParsed {
    categoriaId: string;
}

function Admin() {
    const [autenticado, setAutenticado] = useState(false);
    const [senha, setSenha] = useState('');
    const [erro, setErro] = useState('');

    const [lista, setLista] = useState('');
    const [produtosProcessados, setProdutosProcessados] = useState<ProdutoComCategoria[]>([]);
    const [loading, setLoading] = useState(false);
    const [sucessoMsg, setSucessoMsg] = useState('');

    const [categorias, setCategorias] = useState<Categoria[]>([]);
    const [margens, setMargens] = useState<Record<string, number>>({});
    const [margensMudaram, setMargensMudaram] = useState(false);
    const [abaAtiva, setAbaAtiva] = useState<'lista' | 'margens' | 'cupons' | 'recibos'>('lista');

    // Estado dos recibos
    const [produtosDia, setProdutosDia] = useState<ProdutoDiario[]>([]);
    const [reciboCliente, setReciboCliente] = useState('');
    const [reciboProdutoId, setReciboProdutoId] = useState('');
    const [reciboPagamento, setReciboPagamento] = useState<'PIX' | 'CARTAO' | 'DINHEIRO'>('PIX');
    const [reciboObs, setReciboObs] = useState('');

    // Estado dos cupons
    const [cupons, setCupons] = useState<Cupom[]>([]);
    const [novoCupomCodigo, setNovoCupomCodigo] = useState('');
    const [novoCupomDesconto, setNovoCupomDesconto] = useState(10);
    const [novoCupomValidade, setNovoCupomValidade] = useState('');
    const [novoCupomUsoMax, setNovoCupomUsoMax] = useState(100);

    // Carrega categorias e margens
    useEffect(() => {
        async function carregarDados() {
            const cats = await getCategorias();
            setCategorias(cats);
            const m = await getMargens();
            setMargens(m);
            const c = await getCupons();
            setCupons(c);
        }
        if (autenticado) {
            carregarDados();
        }
    }, [autenticado]);

    // Carrega produtos para recibos
    useEffect(() => {
        async function carregarProdutos() {
            const produtos = await getProdutosDia();
            setProdutosDia(produtos);
        }
        if (autenticado && abaAtiva === 'recibos') {
            carregarProdutos();
        }
    }, [autenticado, abaAtiva]);

    const handleLogin = () => {
        if (senha === ADMIN_PASSWORD) {
            setAutenticado(true);
            setErro('');
        } else {
            setErro('Senha incorreta');
        }
    };

    const handleProcessarLista = async () => {
        setLoading(true);
        setErro('');
        setSucessoMsg('');

        try {
            const categoriasParser = parseListaAtacadista(lista);
            const categoriasComMatch = await verificarProdutosExistentes(categoriasParser);

            // Flatten para exibir
            const todos: ProdutoComCategoria[] = [];
            for (const cat of categoriasComMatch) {
                for (const prod of cat.produtos) {
                    todos.push({
                        ...prod,
                        categoriaId: CATEGORIA_MAP[cat.nome] || 'cat-outros',
                    });
                }
            }

            setProdutosProcessados(todos);
        } catch (error) {
            setErro('Erro ao processar lista');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleUploadFoto = async (index: number, file: File) => {
        const prod = produtosProcessados[index];
        setLoading(true);
        setErro('');

        try {
            const url = await uploadImagem(file, prod.nome);

            if (url) {
                const novos = [...produtosProcessados];
                novos[index] = {
                    ...novos[index],
                    produtoExistente: {
                        id: novos[index].produtoExistente?.id || '',
                        nome: novos[index].nome,
                        url_imagem: url,
                        descricao: novos[index].produtoExistente?.descricao || null,
                    },
                    isNovo: false,
                };
                setProdutosProcessados(novos);
                setSucessoMsg(`✅ Foto do ${prod.nome} carregada!`);
            } else {
                setErro(`❌ Erro ao carregar foto do ${prod.nome}. Verifique o console.`);
            }
        } catch (error) {
            console.error('Erro no upload:', error);
            setErro(`❌ Erro ao carregar foto: ${error}`);
        } finally {
            setLoading(false);
        }
    };

    const handleEditDescricao = (index: number, descricao: string) => {
        const novos = [...produtosProcessados];
        novos[index] = {
            ...novos[index],
            descricao: descricao,
        };
        setProdutosProcessados(novos);
    };

    const handlePublicar = async () => {
        setLoading(true);
        setErro('');

        try {
            // Reagrupa os produtos processados por categoria
            const categoriasMap = new Map<string, { nome: string; produtos: typeof produtosProcessados }>();

            for (const prod of produtosProcessados) {
                const catNome = prod.categoria || 'OUTROS';
                if (!categoriasMap.has(catNome)) {
                    categoriasMap.set(catNome, { nome: catNome, produtos: [] });
                }
                categoriasMap.get(catNome)!.produtos.push(prod);
            }

            const categorias = Array.from(categoriasMap.values());

            // Log para debug
            console.log('📦 Categorias a publicar:');
            let totalProdutos = 0;
            for (const cat of categorias) {
                console.log(`  ${cat.nome}: ${cat.produtos.length} produtos`);
                totalProdutos += cat.produtos.length;
            }
            console.log(`📊 Total de produtos a publicar: ${totalProdutos}`);

            const sucesso = await publicarListaDia(categorias, margens);

            if (sucesso) {
                setSucessoMsg('Lista do dia publicada com sucesso!');
                setProdutosProcessados([]);
                setLista('');
            } else {
                setErro('Erro ao publicar lista');
            }
        } catch (error) {
            setErro('Erro ao publicar lista');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleAtualizarMargem = (catId: string, valor: number) => {
        setMargens(prev => ({ ...prev, [catId]: valor }));
        setMargensMudaram(true);
    };

    const handleSalvarMargens = async () => {
        setLoading(true);
        try {
            for (const catId of Object.keys(margens)) {
                await atualizarMargem(catId, margens[catId]);
            }
            setMargensMudaram(false);
            setSucessoMsg('✅ Margens salvas com sucesso!');
            setTimeout(() => setSucessoMsg(''), 3000);
        } catch (error) {
            setErro('Erro ao salvar margens');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    // Funções de cupons
    const handleGerarCodigo = () => {
        setNovoCupomCodigo(gerarCodigoCupom());
    };

    const handleCriarCupom = async () => {
        if (!novoCupomCodigo) {
            setErro('Digite um código para o cupom');
            return;
        }

        setLoading(true);
        const cupom = await criarCupom(
            novoCupomCodigo,
            novoCupomDesconto / 100,
            novoCupomValidade || undefined,
            novoCupomUsoMax
        );

        if (cupom) {
            setCupons(prev => [cupom, ...prev]);
            setSucessoMsg(`Cupom ${cupom.codigo} criado com sucesso!`);
            setNovoCupomCodigo('');
            setNovoCupomDesconto(10);
            setNovoCupomValidade('');
        } else {
            setErro('Erro ao criar cupom. Verifique se o código já existe.');
        }
        setLoading(false);
    };

    const handleToggleCupom = async (cupom: Cupom) => {
        const sucesso = await toggleCupom(cupom.id, !cupom.ativo);
        if (sucesso) {
            setCupons(prev => prev.map(c =>
                c.id === cupom.id ? { ...c, ativo: !c.ativo } : c
            ));
        }
    };

    const handleExcluirCupom = async (id: string) => {
        const sucesso = await excluirCupom(id);
        if (sucesso) {
            setCupons(prev => prev.filter(c => c.id !== id));
            setSucessoMsg('Cupom excluído!');
        }
    };

    // Tela de login
    if (!autenticado) {
        return (
            <div className={styles.loginContainer}>
                <div className={styles.loginBox}>
                    <h1>ZETA Admin</h1>
                    <p>Digite a senha de acesso</p>
                    <input
                        type="password"
                        value={senha}
                        onChange={(e) => setSenha(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleLogin()}
                        placeholder="Senha"
                        className={styles.input}
                    />
                    {erro && <p className={styles.erro}>{erro}</p>}
                    <button onClick={handleLogin} className={styles.btnPrimary}>
                        Entrar
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className={styles.admin}>
            <header className={styles.header}>
                <h1>ZETA Admin</h1>
                <div className={styles.tabs}>
                    <button
                        className={`${styles.tab} ${abaAtiva === 'lista' ? styles.active : ''}`}
                        onClick={() => setAbaAtiva('lista')}
                    >
                        Lista Diária
                    </button>
                    <button
                        className={`${styles.tab} ${abaAtiva === 'margens' ? styles.active : ''}`}
                        onClick={() => setAbaAtiva('margens')}
                    >
                        Margens
                    </button>
                    <button
                        className={`${styles.tab} ${abaAtiva === 'cupons' ? styles.active : ''}`}
                        onClick={() => setAbaAtiva('cupons')}
                    >
                        Cupons
                    </button>
                    <button
                        className={`${styles.tab} ${abaAtiva === 'recibos' ? styles.active : ''}`}
                        onClick={() => setAbaAtiva('recibos')}
                    >
                        Recibos
                    </button>
                </div>
            </header>

            {erro && <div className={styles.alertErro}>{erro}</div>}
            {sucessoMsg && <div className={styles.alertSucesso}>{sucessoMsg}</div>}

            {/* Aba: Lista Diária */}
            {abaAtiva === 'lista' && (
                <section className={styles.section}>
                    <h2>Colar Lista do Atacadista</h2>
                    <textarea
                        className={styles.textarea}
                        value={lista}
                        onChange={(e) => setLista(e.target.value)}
                        placeholder="Cole aqui a lista do atacadista..."
                        rows={10}
                    />
                    <button
                        onClick={handleProcessarLista}
                        className={styles.btnPrimary}
                        disabled={loading || !lista.trim()}
                    >
                        {loading ? 'Processando...' : 'Processar Lista'}
                    </button>

                    {produtosProcessados.length > 0 && (
                        <div className={styles.preview}>
                            <h3>Produtos Reconhecidos ({produtosProcessados.length})</h3>
                            <div className={styles.produtosGrid}>
                                {produtosProcessados.map((prod, idx) => (
                                    <div key={idx} className={`${styles.produtoCard} ${prod.isNovo ? styles.novo : ''}`}>
                                        <div className={styles.produtoInfo}>
                                            <span className={styles.categoria}>{prod.categoria}</span>
                                            {prod.isNovo && <span className={styles.badgeNovo}>NOVO</span>}
                                            <h4>{prod.nome}</h4>
                                            <p className={styles.variante}>{prod.variante}</p>
                                            <p className={styles.preco}>
                                                Atacado: <strong>R$ {prod.precoAtacado.toFixed(2)}</strong>
                                            </p>
                                            <p className={styles.precoVenda}>
                                                Venda: R$ {(prod.precoAtacado * (1 + (margens[prod.categoriaId] || 0.30))).toFixed(2)}
                                            </p>
                                        </div>

                                        {prod.produtoExistente?.url_imagem ? (
                                            <img
                                                src={prod.produtoExistente.url_imagem}
                                                alt={prod.nome}
                                                className={styles.produtoImg}
                                            />
                                        ) : (
                                            <label className={styles.uploadArea}>
                                                <span>+ Foto</span>
                                                <input
                                                    type="file"
                                                    accept="image/*"
                                                    onChange={(e) => e.target.files?.[0] && handleUploadFoto(idx, e.target.files[0])}
                                                    hidden
                                                />
                                            </label>
                                        )}

                                        <textarea
                                            className={styles.descricaoInput}
                                            placeholder="Adicionar descrição..."
                                            value={prod.descricao || prod.produtoExistente?.descricao || ''}
                                            onChange={(e) => handleEditDescricao(idx, e.target.value)}
                                            rows={2}
                                        />
                                    </div>
                                ))}
                            </div>

                            <button
                                onClick={handlePublicar}
                                className={styles.btnPublicar}
                                disabled={loading}
                            >
                                {loading ? 'Publicando...' : 'Publicar Lista do Dia'}
                            </button>
                        </div>
                    )}
                </section>
            )}

            {/* Aba: Margens */}
            {abaAtiva === 'margens' && (
                <section className={styles.section}>
                    <h2>Margens por Categoria</h2>
                    <p className={styles.descricao}>
                        Configure a porcentagem de lucro para cada categoria. O preço de venda será calculado automaticamente.
                    </p>
                    <div className={styles.margensGrid}>
                        {categorias.map((cat) => (
                            <div key={cat.id} className={styles.margemCard}>
                                <h4>{cat.nome}</h4>
                                <div className={styles.margemInput}>
                                    <input
                                        type="range"
                                        min="0"
                                        max="100"
                                        value={(margens[cat.id] || 0.30) * 100}
                                        onChange={(e) => handleAtualizarMargem(cat.id, parseFloat(e.target.value) / 100)}
                                    />
                                    <span className={styles.margemValor}>
                                        {((margens[cat.id] || 0.30) * 100).toFixed(0)}%
                                    </span>
                                </div>
                                <p className={styles.exemplo}>
                                    Atacado R$1.000 = Venda R$ {(1000 * (1 + (margens[cat.id] || 0.30))).toFixed(0)}
                                </p>
                            </div>
                        ))}
                    </div>

                    <button
                        onClick={handleSalvarMargens}
                        className={styles.btnPrimary}
                        disabled={loading || !margensMudaram}
                        style={{ marginTop: '20px' }}
                    >
                        {loading ? 'Salvando...' : margensMudaram ? '💾 Salvar Margens' : '✓ Margens Salvas'}
                    </button>
                </section>
            )}

            {/* Aba: Cupons */}
            {abaAtiva === 'cupons' && (
                <section className={styles.section}>
                    <h2>Gerenciar Cupons</h2>
                    <p className={styles.descricao}>
                        Crie cupons de desconto para seus clientes. O cliente informa o código na hora de comprar via WhatsApp.
                    </p>

                    {/* Formulário de novo cupom */}
                    <div className={styles.cupomForm}>
                        <h3>Criar Novo Cupom</h3>
                        <div className={styles.cupomFormGrid}>
                            <div className={styles.formGroup}>
                                <label>Código do Cupom</label>
                                <div className={styles.codigoInput}>
                                    <input
                                        type="text"
                                        value={novoCupomCodigo}
                                        onChange={(e) => setNovoCupomCodigo(e.target.value.toUpperCase())}
                                        placeholder="ZETA10"
                                        className={styles.input}
                                    />
                                    <button onClick={handleGerarCodigo} className={styles.btnSecondary}>
                                        Gerar
                                    </button>
                                </div>
                            </div>
                            <div className={styles.formGroup}>
                                <label>Desconto (%)</label>
                                <input
                                    type="number"
                                    value={novoCupomDesconto}
                                    onChange={(e) => setNovoCupomDesconto(parseInt(e.target.value) || 0)}
                                    min="1"
                                    max="100"
                                    className={styles.input}
                                />
                            </div>
                            <div className={styles.formGroup}>
                                <label>Validade (opcional)</label>
                                <input
                                    type="date"
                                    value={novoCupomValidade}
                                    onChange={(e) => setNovoCupomValidade(e.target.value)}
                                    className={styles.input}
                                />
                            </div>
                            <div className={styles.formGroup}>
                                <label>Usos Máximos</label>
                                <input
                                    type="number"
                                    value={novoCupomUsoMax}
                                    onChange={(e) => setNovoCupomUsoMax(parseInt(e.target.value) || 100)}
                                    min="1"
                                    className={styles.input}
                                />
                            </div>
                        </div>
                        <button
                            onClick={handleCriarCupom}
                            className={styles.btnPrimary}
                            disabled={loading || !novoCupomCodigo}
                        >
                            Criar Cupom
                        </button>
                    </div>

                    {/* Lista de cupons */}
                    <div className={styles.cuponsList}>
                        <h3>Cupons Ativos ({cupons.filter(c => c.ativo).length})</h3>
                        {cupons.length === 0 ? (
                            <p className={styles.emptyMsg}>Nenhum cupom criado ainda.</p>
                        ) : (
                            <div className={styles.cuponsGrid}>
                                {cupons.map(cupom => (
                                    <div key={cupom.id} className={`${styles.cupomCard} ${!cupom.ativo ? styles.inativo : ''}`}>
                                        <div className={styles.cupomHeader}>
                                            <span className={styles.cupomCodigo}>{cupom.codigo}</span>
                                            <span className={styles.cupomDesconto}>-{(cupom.desconto * 100).toFixed(0)}%</span>
                                        </div>
                                        <div className={styles.cupomInfo}>
                                            <p>Usos: {cupom.uso_atual}/{cupom.uso_maximo}</p>
                                            {cupom.validade && (
                                                <p>Válido até: {new Date(cupom.validade).toLocaleDateString('pt-BR')}</p>
                                            )}
                                        </div>
                                        <div className={styles.cupomActions}>
                                            <button
                                                onClick={() => handleToggleCupom(cupom)}
                                                className={cupom.ativo ? styles.btnDesativar : styles.btnAtivar}
                                            >
                                                {cupom.ativo ? 'Desativar' : 'Ativar'}
                                            </button>
                                            <button
                                                onClick={() => handleExcluirCupom(cupom.id)}
                                                className={styles.btnExcluir}
                                            >
                                                Excluir
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </section>
            )}

            {/* Aba: Recibos */}
            {abaAtiva === 'recibos' && (
                <section className={styles.section}>
                    <h2>Gerar Recibo de Venda</h2>
                    <p className={styles.descricao}>
                        Preencha os dados da venda e gere um PDF para enviar ao cliente via WhatsApp.
                    </p>

                    <div className={styles.reciboForm}>
                        <div className={styles.formGroup}>
                            <label>Nome do Cliente</label>
                            <input
                                type="text"
                                value={reciboCliente}
                                onChange={(e) => setReciboCliente(e.target.value)}
                                placeholder="Nome completo do cliente"
                                className={styles.input}
                            />
                        </div>

                        <div className={styles.formGroup}>
                            <label>Produto</label>
                            <select
                                value={reciboProdutoId}
                                onChange={(e) => setReciboProdutoId(e.target.value)}
                                className={styles.input}
                            >
                                <option value="">Selecione um produto...</option>
                                {produtosDia.map(p => (
                                    <option key={p.id} value={p.id}>
                                        {p.nome_raw} {p.variante} - R$ {p.preco_venda.toFixed(2)}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className={styles.formGroup}>
                            <label>Forma de Pagamento</label>
                            <select
                                value={reciboPagamento}
                                onChange={(e) => setReciboPagamento(e.target.value as 'PIX' | 'CARTAO' | 'DINHEIRO')}
                                className={styles.input}
                            >
                                <option value="PIX">PIX</option>
                                <option value="CARTAO">Cartão (Crédito/Débito)</option>
                                <option value="DINHEIRO">Dinheiro</option>
                            </select>
                        </div>

                        <div className={styles.formGroup}>
                            <label>Observação (opcional)</label>
                            <textarea
                                value={reciboObs}
                                onChange={(e) => setReciboObs(e.target.value)}
                                placeholder="Ex: Entrega dia 20/01, garantia de 30 dias..."
                                className={styles.textarea}
                                rows={3}
                            />
                        </div>

                        <button
                            onClick={() => {
                                const produto = produtosDia.find(p => p.id === reciboProdutoId);
                                if (!produto) {
                                    setErro('Selecione um produto');
                                    return;
                                }
                                if (!reciboCliente.trim()) {
                                    setErro('Digite o nome do cliente');
                                    return;
                                }

                                const dados: DadosRecibo = {
                                    nomeCliente: reciboCliente,
                                    produto: produto.nome_raw,
                                    variante: produto.variante,
                                    preco: produto.preco_venda,
                                    formaPagamento: reciboPagamento,
                                    observacao: reciboObs || undefined
                                };

                                gerarReciboPDF(dados);
                                setSucessoMsg('Recibo gerado com sucesso!');
                                setReciboCliente('');
                                setReciboProdutoId('');
                                setReciboObs('');
                            }}
                            className={styles.btnPrimary}
                            disabled={!reciboCliente.trim() || !reciboProdutoId}
                        >
                            📄 Gerar Recibo PDF
                        </button>
                    </div>
                </section>
            )}
        </div>
    );
}

export default Admin;

