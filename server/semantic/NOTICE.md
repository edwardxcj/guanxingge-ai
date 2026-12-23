## Retrieval weights

This application uses an adapted subset of MinishLab’s
[potion-multilingual-128M](https://huggingface.co/minishlab/potion-multilingual-128M/tree/73908c3438cf03b6a01bcb9611d62b23d0726f08)
static embedding model. The upstream model card specifies MIT. See the
[MinishLab Model2Vec license](https://github.com/MinishLab/model2vec/blob/main/LICENSE)
copied to [LICENSE](LICENSE). MinishLab identifies BAAI/bge-m3 as the teacher model.

Upstream revision `73908c3438cf03b6a01bcb9611d62b23d0726f08`

* model.safetensors SHA-256 `14b5eb39cb4ce5666da8ad1f3dc6be4346e9b2d601c073302fa0a31bf7943397`
* tokenizer.json SHA-256 `19f1909063da3cfe3bd83a782381f040dccea475f4816de11116444a73e1b6a1`

The local adaptation keeps 29,026 unigram pieces, including 17,053 Chinese
characters or phrases, common Latin word pieces and terms from this site's
English text and example questions. The original 256-dimensional rows are
quantized in 32-value blocks with a little-endian 16-bit scale (divisor
16,384), followed by 16 bytes of paired 4-bit values (low nibble first,
zero point 7). Median cosine between a retained row and its original is
0.9953. This measures quantization fidelity only.

The server uses a reduced tokenizer, vector pooling and cosine ranking.
It does not use these weights to generate text or predict events. Scores are
for ranking and have no probability interpretation. Rare words, negations
and context can be missed. Dates and evidence references need separate
handling. The model runs inside the function and requires no remote download
or call to an embedding API.
