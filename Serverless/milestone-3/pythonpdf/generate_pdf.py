from weasyprint import HTML, CSS

def generate_pdf_from_html(input_html_path, output_pdf_path, base_url=None):
    html = HTML(filename=input_html_path, base_url=base_url)
    html.write_pdf(output_pdf_path)
    print(f"PDF successfully saved to: {output_pdf_path}")

# Example usage
# generate_pdf_from_html("sample.html", "output_weasy.pdf", base_url='.')
