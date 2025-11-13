#!/bin/bash

echo "🚀 Установка OTUS Saga Pattern Application"
echo "=========================================="
echo ""

# Проверка наличия kubectl
if ! command -v kubectl &> /dev/null; then
    echo "❌ kubectl не найден. Установите kubectl."
    exit 1
fi

# Проверка наличия docker
if ! command -v docker &> /dev/null; then
    echo "❌ docker не найден. Установите docker."
    exit 1
fi

echo "✅ kubectl и docker найдены"
echo ""

# Создание namespace
echo "📦 Создание namespace otus-saga..."
kubectl create namespace otus-saga 2>/dev/null || echo "Namespace уже существует"
echo ""

# Проверка Minikube
if command -v minikube &> /dev/null; then
    echo "🔧 Обнаружен Minikube, настройка Docker environment..."
    eval $(minikube docker-env)
    MINIKUBE_IP=$(minikube ip)
    echo "Minikube IP: $MINIKUBE_IP"
    echo ""
fi

# Сборка образа
echo "🏗️  Сборка Docker образа..."
docker build -t saga-app:latest . || {
    echo "❌ Ошибка при сборке образа"
    exit 1
}
echo "✅ Образ собран"
echo ""

# Установка манифестов
echo "☸️  Применение Kubernetes манифестов..."
kubectl apply -f k8s/ || {
    echo "❌ Ошибка при применении манифестов"
    exit 1
}
echo "✅ Манифесты применены"
echo ""

# Ожидание готовности pod
echo "⏳ Ожидание готовности pod..."
kubectl wait --for=condition=ready pod -l app=saga-app -n otus-saga --timeout=120s || {
    echo "⚠️  Pod не готов, проверьте статус: kubectl get pods -n otus-saga"
}
echo ""

# Настройка hosts
if [ -n "$MINIKUBE_IP" ]; then
    echo "🌐 Настройка /etc/hosts..."
    if grep -q "arch.homework" /etc/hosts; then
        echo "arch.homework уже в /etc/hosts"
    else
        echo "Добавьте в /etc/hosts:"
        echo "$MINIKUBE_IP arch.homework"
        echo ""
        echo "Выполните:"
        echo "echo \"$MINIKUBE_IP arch.homework\" | sudo tee -a /etc/hosts"
    fi
fi

echo ""
echo "✨ Установка завершена!"
echo ""
echo "📋 Проверка:"
echo "  kubectl get pods -n otus-saga"
echo "  kubectl get svc -n otus-saga"
echo "  kubectl get ingress -n otus-saga"
echo ""
echo "🧪 Тест:"
echo "  curl http://arch.homework/order"
echo ""
echo "📊 Логи:"
echo "  kubectl logs -n otus-saga -l app=saga-app -f"
echo ""
