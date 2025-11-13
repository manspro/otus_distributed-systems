# Распределенные транзакции - Saga Pattern

Домашнее задание OTUS по теме "Распределенные транзакции"

## Описание паттерна

Используется **Saga с оркестрацией (Orchestration-based Saga)**.

Order Service выступает оркестратором и координирует работу трех сервисов:
- Payment Service - резервирование платежа
- Warehouse Service - резервирование товара на складе
- Delivery Service - резервирование курьера

При ошибке на любом этапе запускаются компенсирующие транзакции в обратном порядке.

Подробное описание: [SAGA_PATTERN.md](SAGA_PATTERN.md)

## Установка

### 1. Создание namespace
```bash
kubectl create namespace otus-saga
```

### 2. Сборка Docker образа

Для Minikube:
```bash
eval $(minikube docker-env)
docker build -t saga-app:latest .
```

### 3. Установка приложения
```bash
kubectl apply -f k8s/
```

Или используйте скрипт:
```bash
./install.sh
```

### 4. Настройка hosts

Для Minikube:
```bash
echo "$(minikube ip) arch.homework" | sudo tee -a /etc/hosts
```

Для других Kubernetes:
```bash
echo "127.0.0.1 arch.homework" | sudo tee -a /etc/hosts
```

## Postman тесты

Импортируйте в Postman:
- `postman_collection.json` - коллекция с тестами
- `postman_environment.json` - переменные окружения

**baseUrl уже установлен:** `http://arch.homework`

### Тесты проверяют:
1. Успешное создание заказа
2. Откат при ошибке платежа (amount > 10000)
3. Откат при отсутствии товара (item-3)
4. Откат при недоступном слоте доставки (2024-01-01T20:00)
5. Получение информации о заказах

## Проверка работы

```bash
# Статус
kubectl get pods -n otus-saga

# Успешный заказ
curl -X POST http://arch.homework/order \
  -H "Content-Type: application/json" \
  -d '{"itemId":"item-1","quantity":2,"amount":1000,"timeSlot":"2024-01-01T10:00"}'

# Заказ с ошибкой (откат Saga)
curl -X POST http://arch.homework/order \
  -H "Content-Type: application/json" \
  -d '{"itemId":"item-1","quantity":1,"amount":15000,"timeSlot":"2024-01-01T14:00"}'

# Логи Saga
kubectl logs -n otus-saga -l app=saga-app -f
```

## Архитектура

```
Order Service (Оркестратор)
    ↓
    ├─→ Payment Service
    ├─→ Warehouse Service
    └─→ Delivery Service

При ошибке → откат всех выполненных шагов
```

## Удаление

```bash
kubectl delete namespace otus-saga
```

Или:
```bash
./uninstall.sh
```

## Разработка

```bash
# Установка зависимостей
npm install

# Запуск в dev режиме
npm run start:dev

# Сборка
npm run build
```
