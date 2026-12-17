.PHONY: build test demo grafico serve assets check clean

build:
	./bin/ara1205 --version

test:
	node --test tests/*.test.ts

demo:
	./bin/ara1205 demo

grafico:
	./bin/ara1205 grafico assets/grafico.svg

serve:
	./bin/ara1205 serve

assets:
	python3 tools/make_assets.py

check: test
	./bin/ara1205 grafico /tmp/ara1205-grafico-check.svg
	diff assets/grafico.svg /tmp/ara1205-grafico-check.svg
	./bin/ara1205 demo > /dev/null
	./bin/ara1205 analyze exemplo/tickets.json > /dev/null

clean:
	rm -rf target node_modules __pycache__ tools/__pycache__ bin/.ara1205-bin
	find . -name __pycache__ -type d -prune -exec rm -rf {} + 2>/dev/null || true
