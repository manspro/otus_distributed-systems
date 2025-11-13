#!/bin/bash

echo "🗑️  Удаление OTUS Saga Pattern Application"
echo "=========================================="
echo ""

read -p "Вы уверены, что хотите удалить namespace otus-saga? (y/N): " -n 1 -r
echo ""

if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo "🗑️  Удаление namespace otus-saga..."
    kubectl delete namespace otus-saga
    echo "✅ Удалено"
else
    echo "❌ Отменено"
fi
