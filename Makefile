.PHONY: build test demo grafico serve assets check clean

build:
	./bin/ara945 --version

test:
	node --test tests/*.test.ts

demo:
	./bin/ara945 demo

grafico:
	./bin/ara945 grafico assets/grafico.svg

serve:
	./bin/ara945 serve

assets:
	python3 tools/make_assets.py

check: test
	./bin/ara945 grafico /tmp/ara945-grafico-check.svg
	diff assets/grafico.svg /tmp/ara945-grafico-check.svg
	./bin/ara945 demo > /dev/null
	./bin/ara945 verificar exemplo/cadeia.json > /dev/null

clean:
	rm -rf node_modules dist
