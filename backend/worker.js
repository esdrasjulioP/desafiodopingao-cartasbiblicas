// Backend para Desafio Bíblico do Pingão
// Sistema de Pontuação Global

export class PontosBiblicoDO {
  constructor(state, env) {
    this.state = state;
    this.env = env;
  }

  async fetch(request) {
    const url = new URL(request.url);
    
    // GET /ranking - Retorna ranking global
    if (request.method === 'GET' && url.pathname === '/ranking') {
      const ranking = await this.state.storage.get('ranking') || [];
      return new Response(JSON.stringify({ ranking }), {
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*'
        }
      });
    }
    
    // POST /adicionar - Adiciona pontos
    if (request.method === 'POST' && url.pathname === '/adicionar') {
      try {
        const body = await request.json();
        const { nome, pontos } = body;
        
        if (!nome || typeof pontos !== 'number') {
          return new Response(JSON.stringify({ erro: 'Dados inválidos' }), {
            status: 400,
            headers: {
              'Content-Type': 'application/json',
              'Access-Control-Allow-Origin': '*'
            }
          });
        }
        
        let ranking = await this.state.storage.get('ranking') || [];
        
        // Procurar jogador existente
        const jogadorExistente = ranking.find(j => j.nome.toLowerCase() === nome.toLowerCase());
        
        if (jogadorExistente) {
          // Atualizar pontos
          jogadorExistente.pontos += pontos;
          jogadorExistente.ultimaAtualizacao = new Date().toISOString();
        } else {
          // Novo jogador
          ranking.push({
            nome: nome.substring(0, 20),
            pontos: pontos,
            nivel: this.calcularNivel(pontos),
            criadoEm: new Date().toISOString(),
            ultimaAtualizacao: new Date().toISOString()
          });
        }
        
        // Atualizar nível de todos
        ranking = ranking.map(j => ({
          ...j,
          nivel: this.calcularNivel(j.pontos)
        }));
        
        // Ordenar por pontos
        ranking.sort((a, b) => b.pontos - a.pontos);
        
        // Limitar a 100 jogadores
        ranking = ranking.slice(0, 100);
        
        await this.state.storage.put('ranking', ranking);
        
        return new Response(JSON.stringify({ 
          sucesso: true, 
          ranking: ranking.slice(0, 10)
        }), {
          headers: {
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*'
          }
        });
      } catch (e) {
        return new Response(JSON.stringify({ erro: 'Erro ao processar' }), {
          status: 500,
          headers: {
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*'
          }
        });
      }
    }

    if (request.method === 'OPTIONS') {
      return new Response(null, {
        headers: {
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type'
        }
      });
    }
    
    return new Response('Not Found', { status: 404 });
  }

  calcularNivel(pontos) {
    if (pontos >= 10000) return 'Diamante';
    if (pontos >= 5000) return 'Ouro';
    if (pontos >= 2000) return 'Prata';
    return 'Bronze';
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === '/ranking' || url.pathname === '/adicionar') {
      const id = env.PontosBiblicoDO.idFromName('pontos-globais');
      return env.PontosBiblicoDO.get(id).fetch(request);
    }

    return new Response(`
      🎯 Desafio Bíblico Backend - Sistema de Pontuação
      
      Status: ✅ ONLINE
      
      Endpoints:
      - GET /ranking - Ranking global
      - POST /adicionar - Adicionar pontos (body: {nome, pontos})
    `, {
      headers: { 
        'Content-Type': 'text/plain; charset=utf-8',
        'Access-Control-Allow-Origin': '*'
      }
    });
  }
};