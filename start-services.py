#!/usr/bin/env python3
"""
Script para iniciar ambos os serviços do MetaFit:
- Backend Node.js (porta 5000)
- Backend AI FastAPI (porta 8000)
"""

import subprocess
import sys
import time
import signal
import os
from pathlib import Path

def start_fastapi():
    """Inicia o serviço FastAPI"""
    print("🚀 Iniciando FastAPI (IA) na porta 8000...")
    
    # Configurar variáveis de ambiente
    env = os.environ.copy()
    env['PORT'] = '8000'
    env['HOST'] = '0.0.0.0'
    
    # Iniciar FastAPI
    return subprocess.Popen([
        'python', '-m', 'uvicorn', 
        'backend-ai.app.main:app',
        '--host', '0.0.0.0',
        '--port', '8000',
        '--reload'
    ], env=env, cwd='.')

def start_nodejs():
    """Inicia o serviço Node.js"""
    print("🚀 Iniciando Node.js na porta 5000...")
    
    # Configurar variáveis de ambiente
    env = os.environ.copy()
    env['AI_API_URL'] = 'http://localhost:8000'
    
    # Iniciar Node.js
    return subprocess.Popen([
        'npm', 'run', 'dev'
    ], env=env, cwd='.')

def wait_for_service(port, service_name, max_attempts=30):
    """Espera um serviço ficar disponível"""
    import socket
    
    for attempt in range(max_attempts):
        try:
            sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
            sock.settimeout(1)
            result = sock.connect_ex(('localhost', port))
            sock.close()
            
            if result == 0:
                print(f"✅ {service_name} está rodando na porta {port}")
                return True
        except:
            pass
        
        print(f"⏳ Aguardando {service_name} na porta {port}... (tentativa {attempt + 1}/{max_attempts})")
        time.sleep(2)
    
    print(f"❌ {service_name} não iniciou na porta {port}")
    return False

def main():
    """Função principal"""
    print("🎯 MetaFit - Iniciando serviços híbridos")
    print("=" * 50)
    
    processes = []
    
    try:
        # Verificar se o diretório backend-ai existe
        if not Path('backend-ai').exists():
            print("❌ Diretório backend-ai não encontrado!")
            print("Execute primeiro a configuração do ambiente Python")
            sys.exit(1)
        
        # Iniciar FastAPI primeiro
        fastapi_process = start_fastapi()
        processes.append(('FastAPI', fastapi_process))
        
        # Aguardar FastAPI ficar disponível
        if not wait_for_service(8000, 'FastAPI'):
            print("❌ Falha ao iniciar FastAPI")
            return
        
        # Aguardar um pouco antes de iniciar o Node.js
        time.sleep(3)
        
        # Iniciar Node.js
        nodejs_process = start_nodejs()
        processes.append(('Node.js', nodejs_process))
        
        # Aguardar Node.js ficar disponível
        if not wait_for_service(5000, 'Node.js'):
            print("❌ Falha ao iniciar Node.js")
            return
        
        print("\n🎉 Todos os serviços estão rodando!")
        print("=" * 50)
        print("📊 Dashboard:      http://localhost:5000")
        print("🤖 API IA:         http://localhost:8000")
        print("📖 Docs IA:       http://localhost:8000/docs")
        print("🔍 Health Check:  http://localhost:5000/api/ai/health")
        print("=" * 50)
        print("Pressione Ctrl+C para parar todos os serviços")
        
        # Aguardar indefinidamente
        while True:
            time.sleep(1)
            
            # Verificar se algum processo morreu
            for name, process in processes:
                if process.poll() is not None:
                    print(f"❌ {name} parou inesperadamente (código: {process.returncode})")
                    return
    
    except KeyboardInterrupt:
        print("\n🛑 Parando serviços...")
    
    finally:
        # Parar todos os processos
        for name, process in processes:
            print(f"⏹️ Parando {name}...")
            try:
                process.terminate()
                process.wait(timeout=5)
            except subprocess.TimeoutExpired:
                print(f"🔥 Forçando parada do {name}...")
                process.kill()
                process.wait()
            except:
                pass
        
        print("✅ Todos os serviços foram parados")

if __name__ == "__main__":
    main()