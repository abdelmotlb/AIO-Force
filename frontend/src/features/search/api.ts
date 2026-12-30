import {
	SEARCH_API_URL,
	SEARCH_CONTENT_TYPE_HEADER,
	SEARCH_HTTP_DELETE_METHOD,
	SEARCH_HTTP_POST_METHOD,
	SEARCH_JSON_CONTENT_TYPE,
	SEARCH_QUERY_PARAM,
	SEARCH_SENTENCE_FIELD,
	SEARCH_TEXT,
	type SearchableItem,
} from './constants'

export async function searchSentences(
	query: string,
	signal: AbortSignal,
): Promise<SearchableItem[]> {
	const url = new URL(SEARCH_API_URL)
	url.searchParams.set(SEARCH_QUERY_PARAM, query)
	const response = await fetch(url, { signal })
	if (!response.ok) throw new Error(SEARCH_TEXT.loadError)
	return await response.json() as SearchableItem[]
}

export async function addSentence(sentence: string): Promise<void> {
	const response = await fetch(SEARCH_API_URL, {
		method: SEARCH_HTTP_POST_METHOD,
		headers: { [SEARCH_CONTENT_TYPE_HEADER]: SEARCH_JSON_CONTENT_TYPE },
		body: JSON.stringify({ [SEARCH_SENTENCE_FIELD]: sentence }),
	})
	if (!response.ok) throw new Error(SEARCH_TEXT.loadError)
}

export async function deleteSentence(itemId: number): Promise<void> {
	const response = await fetch(`${SEARCH_API_URL}/${itemId}`, {
		method: SEARCH_HTTP_DELETE_METHOD,
	})
	if (!response.ok) throw new Error(SEARCH_TEXT.deleteError)
}
