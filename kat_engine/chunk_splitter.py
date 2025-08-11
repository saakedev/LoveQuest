# Chunk Splitter for 800k Token Data


def split_whatsapp_data(file_path: str, chunk_size: int = 15000) -> List[str]:
    """Split WhatsApp data into chunks for processing"""
    
    with open(file_path, 'r', encoding='utf-8') as f:
        data = f.read()
    
    # Rough token estimation (1 token ≈ 4 characters)
    max_chars = chunk_size * 4
    
    chunks = []
    current_chunk = ""
    
    # Split by messages (look for timestamp patterns)
    lines = data.split('\n')
    
    for line in lines:
        if len(current_chunk) + len(line) > max_chars:
            if current_chunk:
                chunks.append(current_chunk)
                current_chunk = line
            else:
                # Line too long, force split
                chunks.append(line[:max_chars])
                current_chunk = line[max_chars:]
        else:
            current_chunk += '\n' + line
    
    if current_chunk:
        chunks.append(current_chunk)
    
    return chunks

# Usage:
chunks = split_whatsapp_data("your_whatsapp_export.txt", 15000)
print(f"Split into {len(chunks)} chunks")
