/// Tree-sitter grammar for AXON v1.0 (.ax)
module.exports = grammar({
  name: "axon",

  extras: ($) => [/\s/, $.comment],

  rules: {
    source_file: ($) => repeat($._item),

    _item: ($) =>
      choice(
        $.import_decl,
        $.struct_decl,
        $.enum_decl,
        $.extern_fn_decl,
        $.function_decl
      ),

    comment: (_) => token(seq("//", /[^\n]*/)),

    import_decl: ($) => seq("import", $.string_literal),

    type_params: ($) => seq("[", sep1($.identifier, ","), "]"),

    struct_decl: ($) =>
      seq(
        optional("pub"),
        "struct",
        $.identifier,
        optional($.type_params),
        "{",
        repeat(seq($.field_decl, optional(","))),
        "}"
      ),

    field_decl: ($) => seq($.identifier, ":", $.type),

    enum_decl: ($) =>
      seq(
        optional("pub"),
        "enum",
        $.identifier,
        optional($.type_params),
        "{",
        repeat(seq($.variant_decl, optional(","))),
        "}"
      ),

    variant_decl: ($) =>
      seq($.identifier, optional(seq("(", $.type, ")"))),

    extern_fn_decl: ($) =>
      seq(
        "extern",
        optional($.string_literal),
        "fn",
        $.identifier,
        "(",
        optional(sep1($.param, ",")),
        ")",
        optional(seq("->", $.type))
      ),

    function_decl: ($) =>
      seq(
        optional("pub"),
        "fn",
        $.identifier,
        optional(seq(".", $.identifier)),
        optional($.type_params),
        "(",
        optional(sep1($.param, ",")),
        ")",
        optional(seq("->", $.type)),
        $.block
      ),

    param: ($) => seq($.identifier, ":", $.type),

    type: ($) =>
      choice(
        seq($.identifier, optional(seq("[", sep1($.type, ","), "]"))),
        "Int", "Float", "Bool", "Str", "Void", "Vec2", "Vec4",
        "SysCaps", "OutCap", "ErrCap", "InCap", "FsReadCap", "FsCap",
        "NetCap", "EnvCap", "ClockCap", "FfiCap", "GpuCap", "SpawnCap"
      ),

    block: ($) => seq("{", repeat($._statement), "}"),

    _statement: ($) =>
      choice(
        $.let_stmt,
        $.return_stmt,
        $.if_stmt,
        $.for_stmt,
        $.while_stmt,
        $.match_expr,
        $.expr_stmt
      ),

    let_stmt: ($) =>
      seq(choice("let", "var"), $.identifier, optional(seq(":", $.type)), "=", $._expr),

    return_stmt: ($) => prec.right(seq("return", optional($._expr))),

    if_stmt: ($) =>
      seq("if", $._expr, $.block, optional(seq("else", choice($.block, $.if_stmt)))),

    for_stmt: ($) => seq("for", $.identifier, "in", $._expr, $.block),

    while_stmt: ($) => seq("while", $._expr, $.block),

    match_expr: ($) => seq("match", $._expr, "{", repeat($.match_arm), "}"),

    match_arm: ($) => seq($._expr, "=>", choice($.block, $._expr), optional(",")),

    expr_stmt: ($) => $._expr,

    _expr: ($) =>
      choice(
        $.closure_expr,
        $.call_expr,
        $.binary_expr,
        $.field_expr,
        $.index_expr,
        $.list_literal,
        $.string_literal,
        $.number_literal,
        $.boolean_literal,
        $.identifier,
        seq("(", $._expr, ")")
      ),

    closure_expr: ($) =>
      prec.right(seq("|", optional(sep1($.param, ",")), "|", optional(seq("->", $.type)), choice($.block, $._expr))),

    call_expr: ($) => prec(10, seq($._expr, "(", optional(sep1($._expr, ",")), ")")),
    field_expr: ($) => prec(9, seq($._expr, ".", $.identifier)),
    index_expr: ($) => prec(9, seq($._expr, "[", $._expr, "]")),
    binary_expr: ($) =>
      prec.left(
        5,
        seq($._expr, choice("+", "-", "*", "/", "%", "==", "!=", "<", "<=", ">", ">=", "&&", "||", "&", "|", "^", ".."), $._expr)
      ),

    list_literal: ($) => seq("[", optional(sep1($._expr, ",")), "]"),
    string_literal: (_) => choice(/f?"([^"\\]|\\.)*"/),
    number_literal: (_) => /\d[\d_]*(\.\d[\d_]*)?/,
    boolean_literal: (_) => choice("true", "false"),
    identifier: (_) => /[a-zA-Z_][a-zA-Z0-9_]*/,
  },
});

function sep1(rule, sep) {
  return seq(rule, repeat(seq(sep, rule)));
}
