const replaceArguments = (text, args) => {
    let result = text
    let index = 0;
    for (const arg of args) {
        result = result.replaceAll('{' + index++ + '}', arg);
    }
    return result
}

export {replaceArguments}