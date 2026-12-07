.DEFAULT_GOAL := all

MAIN       := AnonymousSubmission2027
PDF        := $(MAIN).pdf
TEX_FILES  := $(wildcard *.tex)
BIB_FILES  := $(wildcard *.bib)
STYLE_FILES := $(wildcard *.sty) $(wildcard *.cls)
FIGURE_FILES := $(wildcard figures/*.pdf)

PDFLATEX      ?= pdflatex
BIBTEX        ?= bibtex
LATEX_FLAGS   := -interaction=nonstopmode -halt-on-error -file-line-error

.PHONY: all clean distclean figures rebuild

all: $(PDF)

# BibTeX is run between LaTeX passes so citations and the bibliography are
# resolved in the resulting PDF.  The subsequent passes update references and
# labels until this document's layout is stable.
$(PDF): $(TEX_FILES) $(BIB_FILES) $(STYLE_FILES) $(FIGURE_FILES)
	$(PDFLATEX) $(LATEX_FLAGS) $(MAIN).tex
	$(BIBTEX) $(MAIN)
	$(PDFLATEX) $(LATEX_FLAGS) $(MAIN).tex
	$(PDFLATEX) $(LATEX_FLAGS) $(MAIN).tex
	$(PDFLATEX) $(LATEX_FLAGS) $(MAIN).tex

# Figure generation is opt-in because it requires the experiment result dumps.
figures:
	cd figures && python3 generate_figures.py

rebuild: distclean
	$(MAKE) all

clean:
	rm -f $(MAIN).aux $(MAIN).bbl $(MAIN).blg $(MAIN).fdb_latexmk \
		$(MAIN).fls $(MAIN).log $(MAIN).out $(MAIN).run.xml \
		$(MAIN).synctex.gz $(MAIN).toc

distclean: clean
	rm -f $(PDF)
