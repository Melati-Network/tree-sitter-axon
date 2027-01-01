/// Tree-sitter grammar for AXON v2.0 (.ax)
module.exports = grammar({
  name: "axon",

  extras: ($) => [/\s/, $.line_comment, $.block_comment],

  word: ($) => $.identifier,

  rules: {
    source_file: ($) => repeat($._item),

    _item: ($) =>
      choice(
        $.import_decl,
        $.trait_decl,
        $.impl_decl,
        $.cap_decl,
        $.type_alias,
        $.struct_decl,
        $.enum_decl,
        $.extern_fn_decl,
        $.function_decl
      ),

    line_comment: (_) => token(seq("//", /[^\n]*/)),
    block_comment: (_) => token(seq("/*", /[^*]*\*+([^/*][^*]*\*+)*/, "/")),

    attribute: ($) =>
      seq(
        "#[",
        $.identifier,
        optional(seq("(", optional(sep1(choice($.identifier, $.string_literal, $.number_literal), ",")), ")")),
        "]"
      ),

    import_decl: ($) =>
      seq("import", field("path", $.string_literal), optional(seq("as", field("alias", $.identifier)))),

    type_params: ($) => seq("[", sep1($.identifier, ","), "]"),

    trait_decl: ($) =>
      seq(
        optional("pub"),
        "trait",
        field("name", $.identifier),
        optional($.type_params),
        "{",
        repeat($.trait_method_sig),
        "}"
      ),

    trait_method_sig: ($) =>
      seq(
        "fn",
        field("name", $.identifier),
        "(",
        optional(sep1($.param, ",")),
        ")",
        optional(seq("->", $.type))
      ),

    impl_decl: ($) =>
      seq(
        "impl",
        field("trait", $.type),
        "for",
        field("type", $.type),
        "{",
        repeat($.function_decl),
        "}"
      ),

    cap_decl: ($) =>
      seq(
        optional("pub"),
        "cap",
        field("name", $.identifier),
        "{",
        repeat(seq($.field_decl, optional(","))),
        "}"
      ),

    type_alias: ($) =>
      seq(
        optional("pub"),
        "type",
        field("name", $.identifier),
        optional($.type_params),
        "=",
        $.type
      ),

    struct_decl: ($) =>
      seq(
        repeat($.attribute),
        optional("pub"),
        optional("value"),
        "struct",
        field("name", $.identifier),
        optional($.type_params),
        "{",
        repeat(seq($.field_decl, optional(","))),
        "}"
      ),

    field_decl: ($) => seq(field("name", $.identifier), ":", $.type),

    enum_decl: ($) =>
      seq(
        repeat($.attribute),
        optional("pub"),
        "enum",
        field("name", $.identifier),
        optional($.type_params),
        "{",
        repeat(seq($.variant_decl, optional(","))),
        "}"
      ),

    variant_decl: ($) =>
      seq(field("name", $.identifier), optional(seq("(", $.type, ")"))),

    extern_fn_decl: ($) =>
      seq(
        repeat($.attribute),
        "extern",
        optional($.string_literal),
        "fn",
        field("name", $.identifier),
        "(",
        optional(sep1($.param, ",")),
        ")",
        optional(seq("->", $.type))
      ),

    function_decl: ($) =>
      seq(
        repeat($.attribute),
        optional("pub"),
        "fn",
        field("name", choice($.identifier, seq($.identifier, ".", $.identifier))),
        optional($.type_params),
        "(",
        optional(sep1($.param, ",")),
        ")",
        optional(seq("->", $.type)),
        $.block
      ),

    param: ($) =>
      choice(
        "self",
        seq(field("name", $.identifier), ":", $.type)
      ),

    type: ($) =>
      choice(
        $.fn_type,
        seq(
          choice(
            $.identifier,
            "Int", "i32", "i64", "u8", "u32", "u64", "f32", "f64",
            "Float", "Bool", "Str", "Void", "Vec2", "Vec4",
            "FrameArena", "Buffer", "Weak", "Opt", "Res", "List", "Map", "Ptr",
            "SysCaps", "OutCap", "ErrCap", "InCap", "FsReadCap", "FsCap",
            "NetCap", "EnvCap", "ClockCap", "FfiCap", "GpuCap", "SpawnCap",
            "MmioCap", "AsmCap"
          ),
          optional(seq(".", $.identifier)),
          optional(seq("[", sep1($.type, ","), "]"))
        )
      ),

    fn_type: ($) =>
      prec.right(seq("fn", "(", optional(sep1($.type, ",")), ")", optional(seq("->", $.type)))),

    block: ($) => seq("{", repeat($._statement), "}"),

    _statement: ($) =>
      choice(
        $.let_stmt,
        $.return_stmt,
        $.if_stmt,
        $.for_stmt,
        $.while_stmt,
        $.break_stmt,
        $.continue_stmt,
        $.match_expr,
        $.expr_stmt
      ),

    let_stmt: ($) =>
      seq(choice("let", "var"), field("name", $.identifier), optional(seq(":", $.type)), "=", $._expr),

    return_stmt: ($) => prec.right(seq("return", optional($._expr))),
    break_stmt: (_) => "break",
    continue_stmt: (_) => "continue",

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
        $.unary_expr,
        $.call_expr,
        $.binary_expr,
        $.field_expr,
        $.index_expr,
        $.try_expr,
        $.list_literal,
        $.string_literal,
        $.number_literal,
        $.boolean_literal,
        $.identifier,
        seq("(", $._expr, ")")
      ),

    closure_expr: ($) =>
      prec.right(seq("|", optional(sep1($.param, ",")), "|", optional(seq("->", $.type)), choice($.block, $._expr))),

    unary_expr: ($) => prec(11, seq(choice("-", "!"), $._expr)),
    try_expr: ($) => prec(12, seq($._expr, "?")),
    call_expr: ($) => prec(10, seq($._expr, "(", optional(sep1($._expr, ",")), ")")),
    field_expr: ($) => prec(9, seq($._expr, ".", $.identifier)),
    index_expr: ($) => prec(9, seq($._expr, "[", $._expr, "]")),

    binary_expr: ($) =>
      choice(
        prec.left(8, seq($._expr, choice("*", "/", "%"), $._expr)),
        prec.left(7, seq($._expr, choice("+", "-"), $._expr)),
        prec.left(6, seq($._expr, choice("<<", ">>", "&", "|", "^"), $._expr)),
        prec.left(5, seq($._expr, "..", $._expr)),
        prec.left(4, seq($._expr, choice("==", "!=", "<", "<=", ">", ">="), $._expr)),
        prec.left(3, seq($._expr, "&&", $._expr)),
        prec.left(2, seq($._expr, "||", $._expr)),
        prec.right(1, seq($._expr, choice("=", "+=", "-=", "*=", "/="), $._expr))
      ),

    list_literal: ($) => seq("[", optional(sep1($._expr, ",")), "]"),
    string_literal: (_) => /f?"([^"\\]|\\.)*"/,
    number_literal: (_) => /(0x[0-9a-fA-F_]+|\d[\d_]*(\.\d[\d_]*)?)/,
    boolean_literal: (_) => choice("true", "false"),
    identifier: (_) => /[a-zA-Z_][a-zA-Z0-9_]*/,
  },
});

function sep1(rule, sep) {
  return seq(rule, repeat(seq(sep, rule)));
}
